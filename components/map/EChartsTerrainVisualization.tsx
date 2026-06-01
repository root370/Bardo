"use client";

import { useEffect, useRef, useState } from "react";
import * as GeoTIFF from "geotiff";
import { reprojectDemToGeographicGrid } from "@/lib/demProjection";
import { SacredSite } from "@/lib/types";

// 回退边界（仅在读取旧格式 GeoTIFF 时使用）
const DEFAULT_BOUNDS: [number, number, number, number] = [78, 26, 104, 36];

// 青绿山水色板：赭石低地 → 青绿山脊 → 暖白高峰
const TERRAIN_PALETTE = [
  "#6a4a34",
  "#72865f",
  "#5d876e",
  "#3f776e",
  "#3e6f79",
  "#72958f",
  "#d9d0bd",
];

interface Props {
  sites: SacredSite[];
  activeSiteId: string | null;
  onSiteSelect: (site: SacredSite) => void;
}

function smoothValidGrid(grid: Float32Array, width: number, height: number, passes = 4) {
  let current = new Float32Array(grid);
  const idx = (x: number, y: number) => y * width + x;

  for (let pass = 0; pass < passes; pass++) {
    const next = new Float32Array(current.length);
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const i = idx(x, y);
        const center = current[i];
        if (!Number.isFinite(center)) {
          next[i] = NaN;
          continue;
        }

        let sum = 0;
        let count = 0;
        for (let oy = -1; oy <= 1; oy++) {
          for (let ox = -1; ox <= 1; ox++) {
            const nx = x + ox;
            const ny = y + oy;
            if (nx < 0 || ny < 0 || nx >= width || ny >= height) continue;
            const w = ox === 0 && oy === 0 ? 4 : 1;
            const nv = current[idx(nx, ny)];
            if (!Number.isFinite(nv)) continue;
            sum += nv * w;
            count += w;
          }
        }
        next[i] = count > 0 ? sum / count : center;
      }
    }
    current = next;
  }

  return current;
}

function getQuantile(values: number[], q: number) {
  if (values.length === 0) return 0;
  const i = Math.max(0, Math.min(values.length - 1, Math.floor((values.length - 1) * q)));
  return values[i];
}

function cropToValidExtent(
  grid: Float32Array,
  width: number,
  height: number,
  bounds: [number, number, number, number],
  validMask: Uint8Array,
  padding = 2
) {
  let minX = width - 1;
  let minY = height - 1;
  let maxX = 0;
  let maxY = 0;
  let found = false;
  const idx = (x: number, y: number) => y * width + x;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (validMask[idx(x, y)] !== 1) continue;
      found = true;
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    }
  }

  if (!found) return { grid, width, height, bounds };

  minX = Math.max(0, minX - padding);
  minY = Math.max(0, minY - padding);
  maxX = Math.min(width - 1, maxX + padding);
  maxY = Math.min(height - 1, maxY + padding);

  const nextW = maxX - minX + 1;
  const nextH = maxY - minY + 1;
  const nextGrid = new Float32Array(nextW * nextH);

  for (let y = 0; y < nextH; y++) {
    for (let x = 0; x < nextW; x++) {
      nextGrid[y * nextW + x] = grid[(minY + y) * width + (minX + x)];
    }
  }

  const [minLng, minLat, maxLng, maxLat] = bounds;
  const lngPerPx = (maxLng - minLng) / width;
  const latPerPx = (maxLat - minLat) / height;
  const nextBounds: [number, number, number, number] = [
    minLng + minX * lngPerPx,
    minLat + minY * latPerPx,
    minLng + (maxX + 1) * lngPerPx,
    minLat + (maxY + 1) * latPerPx,
  ];

  return { grid: nextGrid, width: nextW, height: nextH, bounds: nextBounds };
}

export default function EChartsTerrainVisualization({ sites, activeSiteId, onSiteSelect }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<any>(null);
  const terrainMetaRef = useRef<{
    bounds: [number, number, number, number];
    grid: Float32Array;
    normalizedGrid: Float32Array;
    demWidth: number;
    demHeight: number;
  } | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  function buildSiteScatterData() {
    const meta = terrainMetaRef.current;
    if (!meta) return [];
    const [minLng, minLat, maxLng, maxLat] = meta.bounds;
    const lngSpan = Math.max(1e-6, maxLng - minLng);
    const latSpan = Math.max(1e-6, maxLat - minLat);
      const points: Array<{
        value: [number, number, number];
        name: string;
        siteId: string;
      demSampleValue: number | null;
      label: { show: boolean };
      itemStyle: { color: string; borderColor: string; borderWidth: number };
      symbolSize: number;
    }> = [];

    for (const site of sites) {
      const lng = site.coordinates[1];
      const lat = site.coordinates[0];
      if (lng < minLng || lng > maxLng || lat < minLat || lat > maxLat) continue;

      const x = ((lng - minLng) / lngSpan) * (meta.demWidth - 1);
      const yFromNorth = ((maxLat - lat) / latSpan) * (meta.demHeight - 1);
      const gridY = Math.max(0, Math.min(meta.demHeight - 1, Math.round(yFromNorth)));
      const gridX = Math.max(0, Math.min(meta.demWidth - 1, Math.round(x)));
      const elevationSample = meta.grid[gridY * meta.demWidth + gridX];
      const normalized = meta.normalizedGrid[gridY * meta.demWidth + gridX];
      const z = Number.isFinite(normalized) ? normalized + 0.035 : 0.035;
      const active = activeSiteId === site.id;

      points.push({
        value: [x, yFromNorth, z],
        name: site.name.chinese,
        siteId: site.id,
        demSampleValue: Number.isFinite(elevationSample) ? Number(elevationSample.toFixed(3)) : null,
        label: { show: active },
        itemStyle: {
          color: active ? "#f7d79d" : "#d59b52",
          borderColor: active ? "#fff4d8" : "#f0cf9d",
          borderWidth: 1,
        },
        symbolSize: active ? 11 : 8,
      });
    }
    return points;
  }

  useEffect(() => {
    let cancelled = false;
    const cleanupFns: (() => void)[] = [];

    async function init() {
      try {
        const echarts = await import("echarts");
        await import("echarts-gl");

        if (cancelled || !containerRef.current) return;

        // ── 拉取 DEM 数据 ────────────────────────────────────────
        const res = await fetch("/api/dem-data");
        if (!res.ok) throw new Error("无法读取 DEM 数据");

        let grid: Float32Array;
        let validMask: Uint8Array;
        let demWidth: number;
        let demHeight: number;
        let bounds: [number, number, number, number];

        const xWidth = res.headers.get("X-DEM-Width");

        if (xWidth) {
          // ── 新格式：服务端预处理的 Float32 二进制 ──────────────
          demWidth  = parseInt(xWidth);
          demHeight = parseInt(res.headers.get("X-DEM-Height") ?? "200");
          const boundsStr = res.headers.get("X-DEM-Bounds") ?? "78,27,99,36.5";
          bounds = boundsStr.split(",").map(Number) as [number, number, number, number];

          const ab = await res.arrayBuffer();
          const raw = new Float32Array(ab);

          // p5/p95 拉伸色域
          const sorted = Array.from(raw).filter((v) => Number.isFinite(v) && v > 0).sort((a, b) => a - b);
          const vp5  = sorted[Math.floor(sorted.length * 0.05)] ?? 0;
          const vp95 = sorted[Math.floor(sorted.length * 0.95)] ?? 8848;
          const vspan = Math.max(1, vp95 - vp5);

          grid = new Float32Array(demWidth * demHeight);
          validMask = new Uint8Array(demWidth * demHeight);
          for (let i = 0; i < raw.length; i++) {
            const v = raw[i];
            if (!Number.isFinite(v) || v <= 0) {
              grid[i] = NaN;
              validMask[i] = 0;
            } else {
              grid[i] = Math.max(0, Math.min(1, (v - vp5) / vspan));
              validMask[i] = 1;
            }
          }
        } else {
          // ── 旧格式：原始 GeoTIFF，前端解析 ──────────────────────
          const ab = await res.arrayBuffer();
          const tiff = await GeoTIFF.fromArrayBuffer(ab);
          const image = await tiff.getImage();
          const width  = image.getWidth();
          const height = image.getHeight();
          const rasters = await image.readRasters();
          const raster = rasters[0] as Float32Array | Uint16Array | Int16Array;

          let minElev = Infinity, maxElev = -Infinity;
          for (let i = 0; i < raster.length; i++) {
            const v = Number(raster[i]);
            if (!Number.isFinite(v) || v <= -9999 || v >= 10000) continue;
            if (v < minElev) minElev = v;
            if (v > maxElev) maxElev = v;
          }
          if (!Number.isFinite(minElev)) throw new Error("DEM 高程范围无效");

          const MAX_GRID = 200;
          const step = Math.max(1, Math.floor(Math.max(width, height) / MAX_GRID));
          const tw = Math.max(2, Math.floor(width / step));
          const th = Math.max(2, Math.floor(height / step));
          const dem = reprojectDemToGeographicGrid({
            image, raster, width, height,
            targetWidth: tw, targetHeight: th,
            fallbackBounds: DEFAULT_BOUNDS,
            fallbackElevation: minElev,
          });

          bounds = dem.bounds as [number, number, number, number];
          demWidth  = dem.width;
          demHeight = dem.height;

          const validVals: number[] = [];
          for (let i = 0; i < dem.data.length; i++) {
            const v = Number(dem.data[i]);
            if (v > minElev + 1 && v < maxElev) validVals.push(v);
          }
          validVals.sort((a, b) => a - b);
          const vp5  = validVals[Math.floor(validVals.length * 0.05)] ?? minElev;
          const vp95 = validVals[Math.floor(validVals.length * 0.95)] ?? maxElev;
          const vspan = Math.max(1, vp95 - vp5);
          const NODATA = minElev + 1;

          grid = new Float32Array(demWidth * demHeight);
          validMask = new Uint8Array(demWidth * demHeight);
          for (let i = 0; i < grid.length; i++) {
            const v = Number(dem.data[i]);
            if (v < NODATA) {
              grid[i] = NaN;
              validMask[i] = 0;
            } else {
              grid[i] = Math.max(0, Math.min(1, (v - vp5) / vspan));
              validMask[i] = 1;
            }
          }
        }
        const cropped = cropToValidExtent(grid, demWidth, demHeight, bounds, validMask, 3);
        grid = cropped.grid;
        demWidth = cropped.width;
        demHeight = cropped.height;
        bounds = cropped.bounds;

        const demMetersGrid = smoothValidGrid(grid, demWidth, demHeight, 3);
        const validValues: number[] = [];
        for (let i = 0; i < demMetersGrid.length; i++) {
          if (Number.isFinite(demMetersGrid[i])) validValues.push(demMetersGrid[i]);
        }
        validValues.sort((a, b) => a - b);
        const q02 = getQuantile(validValues, 0.02);
        const q98 = getQuantile(validValues, 0.98);
        const span = Math.max(1e-6, q98 - q02);

        const normalizedGrid = new Float32Array(demMetersGrid.length);
        for (let i = 0; i < demMetersGrid.length; i++) {
          const v = demMetersGrid[i];
          if (!Number.isFinite(v)) {
            normalizedGrid[i] = NaN;
            continue;
          }
          normalizedGrid[i] = Math.pow(Math.max(0, Math.min(1, (v - q02) / span)), 0.85);
        }

        if (cancelled || !containerRef.current) return;

        // ── 计算 box 宽深比 ───────────────────────────────────────
        const lngSpan = bounds[2] - bounds[0];
        const latSpan = bounds[3] - bounds[1];
        const BOX_W = 100;
        const BOX_D = Math.round(BOX_W * (latSpan / lngSpan));
        const BOX_H = 11;

        const chart = echarts.init(containerRef.current, undefined, {
          renderer: "webgl",
          width: "auto",
          height: "auto",
        });
        chartRef.current = chart;
        cleanupFns.push(() => chart.dispose());

        const baseOption = {
          backgroundColor: "#D5B996",
          grid3D: {
            show: false,
            boxWidth: BOX_W,
            boxHeight: BOX_H,
            boxDepth: BOX_D,
            viewControl: {
              projection: "perspective",
              autoRotate: false,
              distance: 185,
              alpha: 50,
              beta: -16,
              minAlpha: 5,
              maxAlpha: 85,
              panMouseButton: "right",
              rotateMouseButton: "left",
              zoomSensitivity: 1,
            },
            light: {
              main: { intensity: 1.8, shadow: true, shadowQuality: "high", alpha: 38, beta: 320 },
              ambient: { intensity: 0.55 },
            },
            postEffect: {
              enable: false,
              SSAO: { enable: false, radius: 2.2, intensity: 1.15, quality: "high" },
              bloom: { enable: false },
            },
            temporalSuperSampling: { enable: false },
          },
          // surface equation 使用 x/y 作为网格平面坐标，z 作为高程值
          // 之前 y/z 轴范围写反，会把地形挤压成“斜面/锥形”假象
          xAxis3D: { type: "value", min: 0, max: demWidth - 1, show: false },
          yAxis3D: { type: "value", min: 0, max: demHeight - 1, show: false },
          zAxis3D: { type: "value", min: 0, max: 1, show: false },
          visualMap: {
            show: false,
            dimension: 2,
            min: 0,
            max: 1,
            inRange: { color: TERRAIN_PALETTE },
          },
          series: [
            {
              type: "surface",
              shading: "lambert",
              wireframe: { show: false },
              equation: {
                x: { min: 0, max: demWidth  - 1, step: 1 },
                y: { min: 0, max: demHeight - 1, step: 1 },
                z: (xi: number, yi: number) => {
                  const x = Math.round(xi);
                  const y = demHeight - 1 - Math.round(yi); // 行0=北，翻转
                  const h = normalizedGrid[y * demWidth + x];
                  return Number.isFinite(h) ? h * 0.42 : "-";
                },
              },
            },
            {
              id: "site-points",
              type: "scatter3D",
              coordinateSystem: "cartesian3D",
              data: [],
              label: {
                show: false,
                formatter: "{b}",
                fontFamily: "var(--font-serif)",
                fontSize: 11,
                color: "rgba(255,245,221,0.95)",
                backgroundColor: "rgba(28,22,15,0.56)",
                borderColor: "rgba(229,186,111,0.35)",
                borderWidth: 1,
                borderRadius: 6,
                padding: [3, 6],
              },
              itemStyle: {
                color: "#d59b52",
                opacity: 1,
              },
              tooltip: {
                formatter: (params: any) => {
                  const d = params.data ?? {};
                  const dem = d.demSampleValue;
                  return [
                    `<b>${params.name ?? ""}</b>`,
                    dem !== null && dem !== undefined ? `DEM采样值: ${dem}` : "DEM采样值: --",
                  ].join("<br/>");
                },
              },
            },
          ],
        } as const;

        chart.setOption(baseOption);

        terrainMetaRef.current = { bounds, grid: demMetersGrid, normalizedGrid, demWidth, demHeight };
        const sitePoints = buildSiteScatterData();
        chart.setOption({
          series: [{ id: "site-points", data: sitePoints }],
        });

        chart.on("click", (params: any) => {
          if (params?.seriesId !== "site-points") return;
          const siteId = params?.data?.siteId as string | undefined;
          if (!siteId) return;
          const site = sites.find((s) => s.id === siteId);
          if (site) onSiteSelect(site);
        });

        setIsLoading(false);

        const ro = new ResizeObserver(() => chart.resize());
        ro.observe(containerRef.current!);
        cleanupFns.push(() => ro.disconnect());
      } catch (err) {
        if (!cancelled) {
          console.error("[EChartsTerrain]", err);
          setError(err instanceof Error ? err.message : "地形初始化失败");
          setIsLoading(false);
        }
      }
    }

    void init();
    return () => {
      cancelled = true;
      cleanupFns.forEach((fn) => fn());
    };
  }, []);

  useEffect(() => {
    if (!chartRef.current || !terrainMetaRef.current) return;
    const sitePoints = buildSiteScatterData();
    chartRef.current.setOption({
      series: [{ id: "site-points", data: sitePoints }],
    });
  }, [sites, activeSiteId]);

  return (
    <div className="relative w-full h-full" style={{ background: "#D5B996" }}>
      <div ref={containerRef} className="absolute inset-0" />
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 220 220' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.35'/%3E%3C/svg%3E\")",
          backgroundSize: "220px 220px",
          mixBlendMode: "multiply",
          opacity: 0.12,
        }}
      />
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 88% 72% at center, rgba(0,0,0,0) 45%, rgba(19,25,30,0.2) 75%, rgba(19,25,30,0.32) 100%)",
        }}
      />
      {/* 标题卡 */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute left-1/2 top-7 -translate-x-1/2">
          <div
            className="rounded-[24px] px-7 py-4 text-center"
            style={{
              background: "linear-gradient(180deg, rgba(242,223,185,0.92), rgba(213,177,126,0.85))",
              boxShadow: "0 18px 42px rgba(0,0,0,0.18), inset 0 1px 0 rgba(255,255,255,0.42)",
              border: "1px solid rgba(133,96,51,0.22)",
              minWidth: "280px",
            }}
          >
            <div style={{ fontFamily: "var(--font-serif)", fontSize: "34px", fontWeight: 700, letterSpacing: "0.16em", color: "rgba(58,38,16,0.9)" }}>
              藏地山河
            </div>
            <div style={{ marginTop: "6px", fontFamily: "var(--font-mono)", fontSize: "10px", letterSpacing: "0.22em", textTransform: "uppercase", color: "rgba(93,69,37,0.7)" }}>
              雪域高原 · 江河诸脉 · 圣地巡礼
            </div>
          </div>
        </div>
      </div>

      {/* 加载态 */}
      {isLoading && (
        <div className="absolute inset-0 z-10 flex items-center justify-center pointer-events-none">
          <div
            className="rounded-[20px] px-7 py-5 text-center"
            style={{
              background: "linear-gradient(180deg, rgba(242,223,185,0.96), rgba(213,177,126,0.92))",
              boxShadow: "0 20px 50px rgba(0,0,0,0.2)",
              border: "1px solid rgba(141,100,50,0.2)",
            }}
          >
            <div className="mb-2 text-sm tracking-[0.28em] uppercase text-amber-950/55">Terrain Render</div>
            <div className="text-base text-amber-950/85">正在绘制藏地山河卷轴…</div>
          </div>
        </div>
      )}

      {/* 错误态 */}
      {error && (
        <div className="absolute inset-0 z-10 flex items-center justify-center bg-amber-50/80 text-center">
          <div className="rounded-md border border-red-400/30 bg-red-100/80 px-6 py-5">
            <div className="mb-2 text-base text-red-700">地形加载失败</div>
            <div className="text-sm text-stone-600">{error}</div>
          </div>
        </div>
      )}
    </div>
  );
}
