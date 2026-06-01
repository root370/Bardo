"use client";

import { useEffect, useRef, useState } from "react";
import { TerrainLayer } from "@deck.gl/geo-layers";
import { MapboxOverlay } from "@deck.gl/mapbox";
import maplibregl from "maplibre-gl";
import * as GeoTIFF from "geotiff";
import { SacredSite } from "@/lib/types";
import { reprojectDemToGeographicGrid } from "@/lib/demProjection";

interface MapLibreDeckVisualizationProps {
  sites: SacredSite[];
  activeSiteId: string | null;
  onSiteSelect: (site: SacredSite) => void;
}

interface PreparedTerrainAsset {
  geographicBounds: [number, number, number, number];
  elevationDataUrl: string;
  textureUrl: string;
  elevationDecoder: {
    rScaler: number;
    gScaler: number;
    bScaler: number;
    offset: number;
  };
}

interface RegionAnnotation {
  id: string;
  title: string;
  subtitle?: string;
  coordinates: [number, number];
  variant?: "column" | "river";
}

const DEFAULT_BOUNDS: [number, number, number, number] = [78, 26, 104, 36];
const INITIAL_VIEW_STATE = {
  longitude: 89.8,
  latitude: 31.1,
  zoom: 5.45,
  bearing: 3,
  pitch: 66,
};
const MAX_TEXTURE_DIMENSION = 512;
const REGION_ANNOTATIONS: RegionAnnotation[] = [
  { id: "ali", title: "阿里", subtitle: "冈底斯", coordinates: [81.2, 32.1] },
  { id: "gangdise", title: "冈底斯", subtitle: "圣山诸脉", coordinates: [83.6, 31.2] },
  { id: "qiangtang", title: "羌塘", subtitle: "雪北高原", coordinates: [88.2, 34.2] },
  { id: "nagqu", title: "那曲", subtitle: "牧云之地", coordinates: [92.1, 31.9] },
  { id: "lhasa", title: "拉萨", subtitle: "雪域圣城", coordinates: [91.1, 29.7] },
  { id: "shigatse", title: "日喀则", subtitle: "后藏诸寺", coordinates: [88.8, 29.1] },
  { id: "nyingchi", title: "林芝", subtitle: "江南林海", coordinates: [94.8, 29.7] },
  { id: "changdu", title: "昌都", subtitle: "横断东境", coordinates: [97.2, 31.0] },
  { id: "yarlung", title: "雅鲁藏布江", subtitle: "众水归流", coordinates: [90.4, 29.5], variant: "river" },
];

const MAP_STYLE = {
  version: 8 as const,
  sources: {},
  layers: [
    {
      id: "background",
      type: "background" as const,
      paint: {
        "background-color": "#d9af78",
      },
    },
  ],
};

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value));
}

function smoothstep(edge0: number, edge1: number, value: number) {
  const normalized = clamp((value - edge0) / (edge1 - edge0), 0, 1);
  return normalized * normalized * (3 - 2 * normalized);
}

function quantile(sorted: number[], q: number) {
  if (sorted.length === 0) return NaN;
  const idx = clamp(Math.floor((sorted.length - 1) * q), 0, sorted.length - 1);
  return sorted[idx];
}

function mixColor(a: [number, number, number], b: [number, number, number], t: number): [number, number, number] {
  const safeT = clamp(t, 0, 1);
  return [
    Math.round(a[0] + (b[0] - a[0]) * safeT),
    Math.round(a[1] + (b[1] - a[1]) * safeT),
    Math.round(a[2] + (b[2] - a[2]) * safeT),
  ];
}

function paperNoise(x: number, y: number) {
  const raw = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
  return raw - Math.floor(raw);
}

function encodeTerrariumHeight(heightMeters: number): [number, number, number] {
  const shifted = heightMeters + 32768;
  const r = Math.floor(shifted / 256);
  const g = Math.floor(shifted % 256);
  const b = Math.floor((shifted - Math.floor(shifted)) * 256);
  return [clamp(r, 0, 255), clamp(g, 0, 255), clamp(b, 0, 255)];
}

function getTerrainColor(
  normalized: number,
  relief: number,
  ridgeLight: number,
  paperBlend: number
): [number, number, number] {
  let color: [number, number, number];

  if (normalized < 0.15) {
    color = mixColor([209, 160, 105], [171, 112, 74], normalized / 0.15);
  } else if (normalized < 0.34) {
    color = mixColor([171, 112, 74], [82, 109, 92], (normalized - 0.15) / 0.19);
  } else if (normalized < 0.68) {
    color = mixColor([82, 109, 92], [24, 72, 94], (normalized - 0.34) / 0.34);
  } else if (normalized < 0.88) {
    color = mixColor([24, 72, 94], [45, 102, 97], (normalized - 0.68) / 0.2);
  }
  else {
    color = mixColor([45, 102, 97], [225, 213, 190], (normalized - 0.88) / 0.12);
  }

  if (relief > 0.02) {
    color = mixColor(color, [11, 35, 49], smoothstep(0.02, 0.18, relief) * 0.55);
  }

  if (ridgeLight > 0.01) {
    color = mixColor(color, [213, 178, 116], smoothstep(0.01, 0.16, ridgeLight) * 0.48);
  }

  return mixColor(color, [214, 182, 137], paperBlend * 0.18);
}

function createMarkerElement(site: SacredSite, isActive: boolean) {
  const button = document.createElement("button");
  button.type = "button";
  button.setAttribute("aria-label", `选择 ${site.name.chinese}`);
  button.style.width = isActive ? "20px" : "14px";
  button.style.height = isActive ? "20px" : "14px";
  button.style.borderRadius = "999px";
  button.style.border = isActive ? "1px solid rgba(239, 205, 132, 0.95)" : "1px solid rgba(228,155,15,0.62)";
  button.style.background = isActive
    ? "radial-gradient(circle at 35% 35%, rgba(255,244,214,0.98) 0%, rgba(241,197,95,0.95) 34%, rgba(133,84,25,0.94) 100%)"
    : "radial-gradient(circle at 35% 35%, rgba(255,236,196,0.92) 0%, rgba(228,155,15,0.78) 38%, rgba(96,55,19,0.9) 100%)";
  button.style.boxShadow = isActive
    ? "0 0 18px rgba(228,155,15,0.6), 0 0 36px rgba(255,214,122,0.35), inset 0 0 0 1px rgba(255,249,226,0.45)"
    : "0 0 10px rgba(228,155,15,0.34), inset 0 0 0 1px rgba(255,243,215,0.18)";
  button.style.cursor = "pointer";
  button.style.transition = "all 180ms ease";
  return button;
}

function createAnnotationElement(annotation: RegionAnnotation) {
  const element = document.createElement("div");
  element.setAttribute("aria-hidden", "true");
  element.style.pointerEvents = "none";
  element.style.userSelect = "none";

  if (annotation.variant === "river") {
    element.style.padding = "6px 12px";
    element.style.border = "1px solid rgba(106, 142, 160, 0.28)";
    element.style.borderRadius = "999px";
    element.style.background = "linear-gradient(180deg, rgba(18,34,46,0.68), rgba(7,15,22,0.5))";
    element.style.backdropFilter = "blur(6px)";
    element.style.color = "rgba(196, 223, 230, 0.78)";
    element.style.fontFamily = 'var(--font-serif, "Noto Serif SC", serif)';
    element.style.fontSize = "11px";
    element.style.letterSpacing = "0.28em";
    element.style.textShadow = "0 1px 6px rgba(0,0,0,0.7)";
    element.textContent = annotation.title;
    return element;
  }

  element.style.display = "flex";
  element.style.flexDirection = "column";
  element.style.alignItems = "center";
  element.style.gap = "8px";
  element.style.padding = "10px 8px 12px";
  element.style.background = "linear-gradient(180deg, rgba(236, 211, 168, 0.12), rgba(12, 18, 24, 0.12))";
  element.style.border = "1px solid rgba(225, 187, 120, 0.14)";
  element.style.borderRadius = "999px";
  element.style.boxShadow = "0 10px 24px rgba(0, 0, 0, 0.12)";

  const title = document.createElement("div");
  title.textContent = annotation.title;
  title.style.writingMode = "vertical-rl";
  title.style.textOrientation = "upright";
  title.style.fontFamily = 'var(--font-serif, "Noto Serif SC", serif)';
  title.style.fontSize = "15px";
  title.style.letterSpacing = "0.2em";
  title.style.color = "rgba(247, 234, 206, 0.78)";
  title.style.textShadow = "0 0 12px rgba(255, 244, 221, 0.18), 0 2px 8px rgba(0, 0, 0, 0.62)";

  element.appendChild(title);

  if (annotation.subtitle) {
    const subtitle = document.createElement("div");
    subtitle.textContent = annotation.subtitle;
    subtitle.style.fontFamily = 'var(--font-mono, "JetBrains Mono", monospace)';
    subtitle.style.fontSize = "8px";
    subtitle.style.letterSpacing = "0.22em";
    subtitle.style.textTransform = "uppercase";
    subtitle.style.color = "rgba(202, 175, 120, 0.56)";
    subtitle.style.whiteSpace = "nowrap";
    element.appendChild(subtitle);
  }

  return element;
}

async function prepareTerrainAsset(): Promise<PreparedTerrainAsset> {
  const response = await fetch("/api/dem-data");
  if (!response.ok) {
    throw new Error("无法读取本地 DEM 数据");
  }

  let reprojectedDem: {
    data: Float32Array;
    width: number;
    height: number;
    bounds: [number, number, number, number];
  };
  let minElevation = Infinity;
  let maxElevation = -Infinity;

  const xWidth = response.headers.get("X-DEM-Width");
  if (xWidth) {
    const demWidth = parseInt(xWidth, 10);
    const demHeight = parseInt(response.headers.get("X-DEM-Height") ?? "200", 10);
    const boundsHeader = response.headers.get("X-DEM-Bounds") ?? DEFAULT_BOUNDS.join(",");
    const bounds = boundsHeader.split(",").map(Number) as [number, number, number, number];
    const raw = new Float32Array(await response.arrayBuffer());

    if (raw.length < demWidth * demHeight) {
      throw new Error("DEM 二进制尺寸与头信息不一致");
    }

    const data = new Float32Array(demWidth * demHeight);
    for (let i = 0; i < data.length; i++) {
      const value = Number(raw[i]);
      if (!Number.isFinite(value) || Math.abs(value) > 1_000_000) {
        data[i] = 0;
        continue;
      }
      data[i] = value;
      if (value < minElevation) minElevation = value;
      if (value > maxElevation) maxElevation = value;
    }

    reprojectedDem = {
      data,
      width: demWidth,
      height: demHeight,
      bounds,
    };
  } else {
    const arrayBuffer = await response.arrayBuffer();
    const tiff = await GeoTIFF.fromArrayBuffer(arrayBuffer);
    const image = await tiff.getImage();
    const width = image.getWidth();
    const height = image.getHeight();
    const rasters = await image.readRasters();
    const raster = rasters[0] as Float32Array | Uint16Array | Int16Array;

    for (let i = 0; i < raster.length; i++) {
      const value = Number(raster[i]);
      if (!Number.isFinite(value) || Math.abs(value) > 1_000_000) continue;
      if (value < minElevation) minElevation = value;
      if (value > maxElevation) maxElevation = value;
    }

    if (!Number.isFinite(minElevation) || !Number.isFinite(maxElevation) || minElevation === maxElevation) {
      throw new Error("DEM 高程范围无效");
    }

    const scale = Math.max(width, height) / MAX_TEXTURE_DIMENSION;
    const sampleStep = Math.max(1, Math.floor(scale));
    const sampledWidth = Math.max(2, Math.floor(width / sampleStep));
    const sampledHeight = Math.max(2, Math.floor(height / sampleStep));
    reprojectedDem = reprojectDemToGeographicGrid({
      image,
      raster,
      width,
      height,
      targetWidth: sampledWidth,
      targetHeight: sampledHeight,
      fallbackBounds: DEFAULT_BOUNDS,
      fallbackElevation: minElevation,
    });
  }

  const validElevations: number[] = [];
  for (let i = 0; i < reprojectedDem.data.length; i++) {
    const value = Number(reprojectedDem.data[i]);
    if (!Number.isFinite(value) || Math.abs(value) > 1_000_000) continue;
    validElevations.push(value);
  }
  validElevations.sort((a, b) => a - b);

  const lowQ = quantile(validElevations, 0.03);
  const highQ = quantile(validElevations, 0.97);
  const displayMin = Number.isFinite(lowQ) ? lowQ : minElevation;
  const displayMax = Number.isFinite(highQ) ? highQ : maxElevation;
  const displaySpan = Math.max(1e-6, displayMax - displayMin);

  const elevationCanvas = document.createElement("canvas");
  elevationCanvas.width = reprojectedDem.width;
  elevationCanvas.height = reprojectedDem.height;
  const elevationCtx = elevationCanvas.getContext("2d");

  const textureCanvas = document.createElement("canvas");
  textureCanvas.width = reprojectedDem.width;
  textureCanvas.height = reprojectedDem.height;
  const textureCtx = textureCanvas.getContext("2d");

  if (!elevationCtx || !textureCtx) {
    throw new Error("浏览器不支持 Canvas 纹理生成");
  }

  const elevationImage = elevationCtx.createImageData(reprojectedDem.width, reprojectedDem.height);
  const textureImage = textureCtx.createImageData(reprojectedDem.width, reprojectedDem.height);

  for (let y = 0; y < reprojectedDem.height; y++) {
    for (let x = 0; x < reprojectedDem.width; x++) {
      const sourceIndex = y * reprojectedDem.width + x;
      const safeValue = Number(reprojectedDem.data[sourceIndex]);
      const clipped = clamp((safeValue - displayMin) / displaySpan, 0, 1);
      const normalized = Math.pow(clipped, 0.72);
      const shapedHeight = normalized * 5200;
      const rightValue = Number(
        reprojectedDem.data[y * reprojectedDem.width + Math.min(reprojectedDem.width - 1, x + 1)]
      );
      const lowerValue = Number(
        reprojectedDem.data[Math.min(reprojectedDem.height - 1, y + 1) * reprojectedDem.width + x]
      );
      const slope = Math.abs(rightValue - safeValue) + Math.abs(lowerValue - safeValue);
      const relief = clamp(slope / Math.max(1, maxElevation - minElevation) * 7.5, 0, 1);
      const ridgeLight = smoothstep(0.42, 0.94, normalized) * relief;
      const paperBlend = paperNoise(x * 0.65, y * 0.65);
      const [r, g, b] = getTerrainColor(normalized, relief, ridgeLight, paperBlend);
      const [hr, hg, hb] = encodeTerrariumHeight(shapedHeight);
      const pixelIndex = (y * reprojectedDem.width + x) * 4;

      elevationImage.data[pixelIndex] = hr;
      elevationImage.data[pixelIndex + 1] = hg;
      elevationImage.data[pixelIndex + 2] = hb;
      elevationImage.data[pixelIndex + 3] = 255;

      textureImage.data[pixelIndex] = r;
      textureImage.data[pixelIndex + 1] = g;
      textureImage.data[pixelIndex + 2] = b;
      textureImage.data[pixelIndex + 3] = 255;
    }
  }

  elevationCtx.putImageData(elevationImage, 0, 0);
  textureCtx.putImageData(textureImage, 0, 0);

  return {
    geographicBounds: reprojectedDem.bounds,
    elevationDataUrl: elevationCanvas.toDataURL("image/png"),
    textureUrl: textureCanvas.toDataURL("image/png"),
    elevationDecoder: {
      rScaler: 256,
      gScaler: 1,
      bScaler: 1 / 256,
      offset: -32768,
    },
  };
}

export default function MapLibreDeckVisualization({
  sites,
  activeSiteId,
  onSiteSelect,
}: MapLibreDeckVisualizationProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const overlayRef = useRef<MapboxOverlay | null>(null);
  const markerRefs = useRef<Map<string, { marker: maplibregl.Marker; element: HTMLButtonElement }>>(new Map());
  const annotationRefs = useRef<Map<string, maplibregl.Marker>>(new Map());
  const onSiteSelectRef = useRef(onSiteSelect);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    onSiteSelectRef.current = onSiteSelect;
  }, [onSiteSelect]);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    let cancelled = false;
    const markers = markerRefs.current;
    const annotations = annotationRefs.current;

    async function setup() {
      try {
        await import("maplibre-gl/dist/maplibre-gl.css");

        if (cancelled || !containerRef.current) return;

        const map = new maplibregl.Map({
          container: containerRef.current,
          style: MAP_STYLE,
          center: [INITIAL_VIEW_STATE.longitude, INITIAL_VIEW_STATE.latitude],
          zoom: INITIAL_VIEW_STATE.zoom,
          pitch: INITIAL_VIEW_STATE.pitch,
          bearing: INITIAL_VIEW_STATE.bearing,
          attributionControl: false,
        });

        mapRef.current = map;

        await new Promise<void>((resolve) => {
          if (map.loaded()) {
            resolve();
            return;
          }
          void map.once("load", () => resolve());
        });

        if (cancelled) return;

        map.addControl(new maplibregl.NavigationControl({ visualizePitch: true }), "top-right");

        const overlay = new MapboxOverlay({
          interleaved: false,
          layers: [],
        });
        overlayRef.current = overlay;
        map.addControl(overlay);

        REGION_ANNOTATIONS.forEach((annotation) => {
          if (annotations.has(annotation.id)) return;
          const marker = new maplibregl.Marker({
            element: createAnnotationElement(annotation),
            anchor: annotation.variant === "river" ? "center" : "bottom",
          })
            .setLngLat(annotation.coordinates)
            .addTo(map);
          annotations.set(annotation.id, marker);
        });

        const terrainAsset = await prepareTerrainAsset();
        if (cancelled) return;

        console.log("[MapLibreDeck] Terrain asset prepared:", {
          bounds: terrainAsset.geographicBounds,
          elevationDataLength: terrainAsset.elevationDataUrl.length,
          textureLength: terrainAsset.textureUrl.length,
          decoder: terrainAsset.elevationDecoder,
        });

        overlay.setProps({
          layers: [
            new TerrainLayer({
              id: "bardo-terrain-layer",
              elevationData: terrainAsset.elevationDataUrl,
              texture: terrainAsset.textureUrl,
              bounds: terrainAsset.geographicBounds,
              elevationDecoder: terrainAsset.elevationDecoder,
              elevationScale: 2.2,
              color: [228, 155, 15],
              meshMaxError: 8,
              wireframe: false,
              material: {
                ambient: 0.26,
                diffuse: 0.78,
                shininess: 26,
                specularColor: [40, 34, 24],
              },
            }),
          ],
        });

        console.log("[MapLibreDeck] Terrain layer added to overlay");

        const terrainCenter: [number, number] = [
          (terrainAsset.geographicBounds[0] + terrainAsset.geographicBounds[2]) / 2,
          (terrainAsset.geographicBounds[1] + terrainAsset.geographicBounds[3]) / 2,
        ];

        map.easeTo({
          center: terrainCenter,
          zoom: 5.8,
          pitch: INITIAL_VIEW_STATE.pitch,
          bearing: INITIAL_VIEW_STATE.bearing,
          duration: 0,
        });

        setIsLoading(false);
      } catch (setupError) {
        console.error("[MapLibreDeck] Failed to initialize terrain overlay:", setupError);
        setError(setupError instanceof Error ? setupError.message : "地形初始化失败");
        setIsLoading(false);
      }
    }

    void setup();

    return () => {
      cancelled = true;
      markers.forEach(({ marker }) => marker.remove());
      markers.clear();
      annotations.forEach((marker) => marker.remove());
      annotations.clear();
      if (overlayRef.current) {
        mapRef.current?.removeControl(overlayRef.current);
        overlayRef.current.finalize();
        overlayRef.current = null;
      }
      mapRef.current?.remove();
      mapRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (!mapRef.current) return;

    for (const site of sites) {
      if (markerRefs.current.has(site.id)) continue;

      const element = createMarkerElement(site, site.id === activeSiteId);
      element.addEventListener("click", () => {
        onSiteSelectRef.current(site);
      });

      const marker = new maplibregl.Marker({
        element,
        anchor: "center",
      })
        .setLngLat([site.coordinates[1], site.coordinates[0]])
        .addTo(mapRef.current);

      markerRefs.current.set(site.id, { marker, element });
    }

    for (const [siteId, markerData] of markerRefs.current.entries()) {
      if (!sites.some((site) => site.id === siteId)) {
        markerData.marker.remove();
        markerRefs.current.delete(siteId);
      }
    }
  }, [sites, activeSiteId]);

  useEffect(() => {
    markerRefs.current.forEach(({ element }, siteId) => {
      const site = sites.find((item) => item.id === siteId);
      if (!site) return;

      const active = siteId === activeSiteId;
      const nextElement = createMarkerElement(site, active);
      element.style.width = nextElement.style.width;
      element.style.height = nextElement.style.height;
      element.style.border = nextElement.style.border;
      element.style.background = nextElement.style.background;
      element.style.boxShadow = nextElement.style.boxShadow;
    });
  }, [activeSiteId, sites]);

  useEffect(() => {
    if (!mapRef.current) return;

    if (!activeSiteId) {
      mapRef.current.easeTo({
        center: [INITIAL_VIEW_STATE.longitude, INITIAL_VIEW_STATE.latitude],
        zoom: INITIAL_VIEW_STATE.zoom,
        pitch: INITIAL_VIEW_STATE.pitch,
        bearing: INITIAL_VIEW_STATE.bearing,
        duration: 900,
      });
      return;
    }

    const site = sites.find((item) => item.id === activeSiteId);
    if (!site) return;

    mapRef.current.easeTo({
      center: [site.coordinates[1], site.coordinates[0]],
      zoom: 8.2,
      pitch: 64,
      bearing: 16,
      duration: 1600,
    });
  }, [activeSiteId, sites]);

  return (
    <div className="relative w-full h-full">
      <div ref={containerRef} className="absolute inset-0" />
      <div className="absolute inset-0 pointer-events-none">
        <div
          className="absolute inset-0"
          style={{
            background: `
              radial-gradient(circle at 50% 52%, rgba(233, 195, 132, 0.06) 0%, rgba(233, 195, 132, 0.02) 26%, transparent 56%),
              linear-gradient(180deg, rgba(223, 175, 112, 0.12) 0%, rgba(223, 175, 112, 0.02) 16%, transparent 30%)
            `,
            mixBlendMode: "multiply",
          }}
        />
        <div
          className="absolute inset-0"
          style={{
            backgroundImage:
              "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.82' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")",
            backgroundSize: "220px 220px",
            opacity: 0.1,
            mixBlendMode: "soft-light",
          }}
        />
        <div
          className="absolute inset-0"
          style={{
            background: "none",
          }}
        />
        <div className="absolute left-1/2 top-7 -translate-x-1/2">
          <div
            className="rounded-[24px] px-7 py-4 text-center"
            style={{
              background: "linear-gradient(180deg, rgba(242, 223, 185, 0.92), rgba(213, 177, 126, 0.85))",
              boxShadow: "0 18px 42px rgba(0, 0, 0, 0.24), inset 0 1px 0 rgba(255,255,255,0.42)",
              border: "1px solid rgba(133, 96, 51, 0.18)",
              minWidth: "280px",
            }}
          >
            <div
              style={{
                fontFamily: "var(--font-serif)",
                fontSize: "34px",
                fontWeight: 700,
                letterSpacing: "0.16em",
                color: "rgba(58, 38, 16, 0.9)",
              }}
            >
              藏地山河
            </div>
            <div
              style={{
                marginTop: "6px",
                fontFamily: "var(--font-mono)",
                fontSize: "10px",
                letterSpacing: "0.22em",
                textTransform: "uppercase",
                color: "rgba(93, 69, 37, 0.7)",
              }}
            >
              雪域高原 · 江河诸脉 · 圣地巡礼
            </div>
          </div>
        </div>
      </div>

      {isLoading && (
        <div className="absolute inset-0 z-10 flex items-center justify-center bg-black/32 backdrop-blur-[1px] pointer-events-none">
          <div
            className="rounded-[20px] px-7 py-5 text-center"
            style={{
              background: "linear-gradient(180deg, rgba(242, 223, 185, 0.92), rgba(213, 177, 126, 0.88))",
              boxShadow: "0 20px 50px rgba(0,0,0,0.26)",
              border: "1px solid rgba(141, 100, 50, 0.18)",
            }}
          >
            <div className="mb-2 text-sm tracking-[0.28em] uppercase text-amber-950/55">Terrain Render</div>
            <div className="text-base text-amber-950/85">正在绘制藏地山河卷轴…</div>
          </div>
        </div>
      )}

      {error && (
        <div className="absolute inset-0 z-10 flex items-center justify-center bg-black/80 text-center">
          <div className="rounded-md border border-red-500/30 bg-red-950/35 px-6 py-5">
            <div className="mb-2 text-base text-red-300">地形加载失败</div>
            <div className="text-sm text-stone-300">{error}</div>
          </div>
        </div>
      )}
    </div>
  );
}
