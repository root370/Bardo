"use client";

import { useEffect, useRef } from "react";
import type maplibregl from "maplibre-gl";
import { SacredSite } from "@/lib/types";
import { MAP_CENTER, MAP_ZOOM } from "@/lib/sacred-sites";

interface LiminalMapProps {
  sites: SacredSite[];
  activeSiteId: string | null;
  panelOpen: boolean;
  onSiteSelect: (site: SacredSite) => void;
}

// ── Lotus marker SVG (preserved from Leaflet version) ──────────
function buildLotusIconSVG(active: boolean): string {
  const color = active ? "#D4AF37" : "#8B7355"; // 香槟金 vs 暗金
  const glow = active ? "4" : "2";
  const size = active ? 38 : 32;
  const cx = size / 2;
  const cy = size / 2;
  const r = size * 0.42;

  const outerPetals = Array.from({ length: 8 })
    .map((_, i) => {
      const angle = (i * Math.PI * 2) / 8;
      const px = cx + Math.cos(angle) * r * 0.82;
      const py = cy + Math.sin(angle) * r * 0.82;
      const cp1x = cx + Math.cos(angle - 0.5) * r * 0.55;
      const cp1y = cy + Math.sin(angle - 0.5) * r * 0.55;
      const cp2x = cx + Math.cos(angle + 0.5) * r * 0.55;
      const cp2y = cy + Math.sin(angle + 0.5) * r * 0.55;
      return `<path d="M ${cx} ${cy} Q ${cp1x} ${cp1y} ${px} ${py} Q ${cp2x} ${cp2y} ${cx} ${cy}" stroke="${color}" stroke-width="1" fill="${color}20" opacity="${active ? 0.9 : 0.75}"/>`;
    })
    .join("");

  const innerPetals = Array.from({ length: 8 })
    .map((_, i) => {
      const angle = (i * Math.PI * 2) / 8 + Math.PI / 8;
      const px = cx + Math.cos(angle) * r * 0.52;
      const py = cy + Math.sin(angle) * r * 0.52;
      const cp1x = cx + Math.cos(angle - 0.6) * r * 0.32;
      const cp1y = cy + Math.sin(angle - 0.6) * r * 0.32;
      const cp2x = cx + Math.cos(angle + 0.6) * r * 0.32;
      const cp2y = cy + Math.sin(angle + 0.6) * r * 0.32;
      return `<path d="M ${cx} ${cy} Q ${cp1x} ${cp1y} ${px} ${py} Q ${cp2x} ${cp2y} ${cx} ${cy}" stroke="${color}" stroke-width="0.8" fill="${color}15" opacity="${active ? 0.7 : 0.5}"/>`;
    })
    .join("");

  return `
    <svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <filter id="lg${active ? "a" : "i"}" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="${glow}" result="b"/>
          <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
        </filter>
      </defs>
      <g filter="url(#lg${active ? "a" : "i"})">
        ${outerPetals}
        ${innerPetals}
        <circle cx="${cx}" cy="${cy}" r="${r * 0.16}" stroke="${color}" stroke-width="1" fill="${active ? color + "40" : color + "20"}"/>
        <circle cx="${cx}" cy="${cy}" r="${r * 0.05}" fill="${color}"/>
      </g>
    </svg>
  `;
}

function buildTripleLabelHtml(site: SacredSite, isActive: boolean): string {
  const bgOpacity = isActive ? 0.95 : 0.85;
  const borderColor = isActive ? "rgba(212, 175, 55, 0.5)" : "rgba(139, 115, 85, 0.3)";
  const tibetanColor = isActive ? "#D4AF37" : "#8B7355"; // 香槟金
  const chineseColor = isActive ? "#FFFFFF" : "#C0B5A0";

  return `
    <div style="
      background:rgba(5,4,4,${bgOpacity});
      border:1px solid ${borderColor};
      padding:8px 12px;
      min-width:120px;
      pointer-events:none;
      border-radius:4px;
      box-shadow: 0 4px 12px rgba(0,0,0,0.6);
      backdrop-filter: blur(8px);
    ">
      <div style="
        font-family:'Tibetan Machine Uni',serif;
        font-size:11px;
        color:${tibetanColor};
        letter-spacing:0.02em;
        line-height:1.4;
        text-shadow: 0 1px 3px rgba(0,0,0,0.8);
      ">${site.name.tibetan}</div>
      <div style="
        font-family:'Noto Serif SC',serif;
        font-size:12px;
        color:${chineseColor};
        margin-top:3px;
        font-weight:600;
        text-shadow: 0 1px 3px rgba(0,0,0,0.8);
      ">${site.name.chinese}</div>
    </div>
  `;
}

// ── MapLibre style definition ──────────────────────────────────
const MAP_STYLE = {
  version: 8 as const,
  sources: {
    // ESRI World Shaded Relief — 专业地形晕渲，免费无需 key
    terrain_base: {
      type: "raster" as const,
      tiles: ["https://server.arcgisonline.com/ArcGIS/rest/services/World_Shaded_Relief/MapServer/tile/{z}/{y}/{x}"],
      tileSize: 256,
      minzoom: 1,
      maxzoom: 13,
      attribution: "© Esri, USGS, NOAA",
    },
    dem: {
      type: "raster-dem" as const,
      encoding: "terrarium" as const,
      tiles: ["https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png"],
      tileSize: 256,
      maxzoom: 12,
    },
  },
  layers: [
    {
      id: "terrain-base-layer",
      type: "raster" as const,
      source: "terrain_base",
      paint: {
        // 国画青绿调色：天空琥珀暖色 + 山脉深青绿墨色
        "raster-brightness-min": 0.0,
        "raster-brightness-max": 0.50,
        "raster-contrast": 0.65,
        "raster-saturation": 0.55,
        "raster-opacity": 1.0,
        "raster-hue-rotate": 160,
      },
    },
    {
      // 全局底层 hillshade：国画风格光影
      id: "base-hillshade",
      type: "hillshade" as const,
      source: "dem",
      paint: {
        "hillshade-exaggeration": 0.45,
        "hillshade-shadow-color": "rgba(20, 35, 30, 0.85)",
        "hillshade-highlight-color": "rgba(180, 140, 80, 0.15)",
        "hillshade-accent-color": "rgba(60, 80, 70, 0.25)",
        "hillshade-illumination-direction": 315,
        "hillshade-illumination-anchor": "map",
      },
    },
  ],
  terrain: {
    source: "dem",
    exaggeration: 0.1, // 全局极简，几乎平坦
  },
  fog: {
    range: [1, 8],
    color: "rgba(180, 140, 80, 0.8)",
    "horizon-blend": 0.15,
    "high-color": "rgba(100, 120, 100, 0.85)",
    "space-color": "rgba(60, 80, 70, 0.95)",
    "star-intensity": 0.0,
  },
  sky: {
    "sky-color": "rgba(80, 110, 105, 1)",
    "sky-horizon-blend": 0.25,
    "horizon-color": "rgba(180, 140, 80, 0.6)",
    "horizon-fog-blend": 0.35,
    "fog-color": "rgba(100, 120, 100, 0.7)",
    "fog-ground-blend": 0.5,
  },
};

export default function LiminalMap({ sites, activeSiteId, panelOpen, onSiteSelect }: LiminalMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const markerElementsRef = useRef<Map<string, HTMLElement>>(new Map());
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const markersRef = useRef<any[]>([]);
  const activeSiteIdRef = useRef(activeSiteId);
  const panelOpenRef = useRef(panelOpen);
  const onSiteSelectRef = useRef(onSiteSelect);
  const sitesRef = useRef(sites);
  const spotlightLayerIdRef = useRef<string | null>(null);
  const terrainAnimRef = useRef<number | null>(null);
  const currentExaggerationRef = useRef<number>(0.1);

  // Smoothly interpolate terrain exaggeration via rAF
  function animateTerrainTo(target: number, duration: number) {
    if (!mapRef.current) return;
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
    const map = mapRef.current;
    const from = currentExaggerationRef.current;
    if (Math.abs(from - target) < 0.005) return;
    if (terrainAnimRef.current !== null) cancelAnimationFrame(terrainAnimRef.current);
    const t0 = performance.now();
    function step(now: number) {
      const p = Math.min((now - t0) / duration, 1);
      // ease-in-out quad
      const e = p < 0.5 ? 2 * p * p : -1 + (4 - 2 * p) * p;
      const val = from + (target - from) * e;
      currentExaggerationRef.current = val;
      // eslint-disable-next-line @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access
      (map as any).setTerrain({ source: "dem", exaggeration: val });
      if (p < 1) {
        terrainAnimRef.current = requestAnimationFrame(step);
      } else {
        terrainAnimRef.current = null;
      }
    }
    terrainAnimRef.current = requestAnimationFrame(step);
  }

  useEffect(() => { activeSiteIdRef.current = activeSiteId; }, [activeSiteId]);
  useEffect(() => { panelOpenRef.current = panelOpen; }, [panelOpen]);
  useEffect(() => { onSiteSelectRef.current = onSiteSelect; }, [onSiteSelect]);
  useEffect(() => { sitesRef.current = sites; }, [sites]);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  function addMarker(map: any, maplibregl: any, site: SacredSite) {
    const isActive = site.id === activeSiteIdRef.current;
    const size = isActive ? 38 : 32;

    const el = document.createElement("div");
    el.className = `lotus-marker-container${isActive ? " active" : ""}`;
    el.style.width = `${size}px`;
    el.style.height = `${size}px`;
    el.style.cursor = "pointer";
    el.style.transition = "all 0.3s ease";
    el.innerHTML = buildLotusIconSVG(isActive);

    markerElementsRef.current.set(site.id, el);

    // Always-visible label above the marker
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access
    const popup = new maplibregl.Popup({
      closeButton: false,
      closeOnClick: false,
      offset: [0, -22],
      className: `bardo-maplibre-popup bardo-permanent-label${isActive ? " active" : ""}`,
      maxWidth: "220px",
      anchor: "bottom",
    // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
    })
      .setLngLat([site.coordinates[1], site.coordinates[0]])
      .setHTML(buildTripleLabelHtml(site, isActive))
      .addTo(map);

    el.addEventListener("click", () => {
      onSiteSelectRef.current(site);
    });

    // eslint-disable-next-line @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access
    const marker = new maplibregl.Marker({ element: el, anchor: "center" })
      // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
      .setLngLat([site.coordinates[1], site.coordinates[0]])
      // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
      .addTo(map);

    // Store marker and popup references with site id for later updates
    markersRef.current.push({ marker, popup, siteId: site.id });
  }

  // ── Map initialization ─────────────────────────────────────
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (mapRef.current) return;
    if (!containerRef.current) return;

    let cancelled = false;
    const markerElementsSnapshot = markerElementsRef.current;


    void Promise.all([
      import("maplibre-gl"),
      // inject MapLibre CSS once
      (() => {
        if (document.getElementById("maplibre-css")) return Promise.resolve();
        const link = document.createElement("link");
        link.id = "maplibre-css";
        link.rel = "stylesheet";
        link.href = "https://unpkg.com/maplibre-gl@4.7.1/dist/maplibre-gl.css";
        document.head.appendChild(link);
        return new Promise<void>((res) => { link.onload = () => res(); setTimeout(res, 1000); });
      })(),
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    ]).then(([mlgl]: [any, void]) => {
      if (cancelled || !containerRef.current || mapRef.current) return;

      // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access
      const maplibregl = mlgl.default ?? mlgl;

      // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access
      const map = new maplibregl.Map({
        container: containerRef.current,
        style: MAP_STYLE,
        // MapLibre uses [lng, lat]; our data is [lat, lng]
        center: [MAP_CENTER[1], MAP_CENTER[0]],
        zoom: MAP_ZOOM,
        pitch: 5,
        bearing: 0,
        maxPitch: 85,
        antialias: true,
        attributionControl: false,
      });

      // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
      mapRef.current = map;

      // eslint-disable-next-line @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access
      map.on("load", () => {
        sitesRef.current.forEach((site) => {
          addMarker(map, maplibregl, site);
        });
      });
    }).catch((err: unknown) => {
      console.error("Failed to load MapLibre GL:", err);
    });

    return () => {
      cancelled = true;
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }

      markerElementsSnapshot.clear();
      markersRef.current = [];
    };
     
  }, []);

  // ── Update active marker appearance ───────────────────────
  useEffect(() => {
    markerElementsRef.current.forEach((el, siteId) => {
      const isActive = siteId === activeSiteId;
      const size = isActive ? 38 : 32;
      el.className = `lotus-marker-container${isActive ? " active" : ""}`;
      el.style.width = `${size}px`;
      el.style.height = `${size}px`;
      el.innerHTML = buildLotusIconSVG(isActive);

      // Update the popup label and class
      const markerData = markersRef.current.find(m => m.siteId === siteId);
      if (markerData && markerData.popup) {
        const site = sites.find(s => s.id === siteId);
        if (site) {
          // eslint-disable-next-line @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access
          markerData.popup.setHTML(buildTripleLabelHtml(site, isActive));

          // Update popup className to reflect active state
          // eslint-disable-next-line @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access
          const popupEl = markerData.popup.getElement();
          if (popupEl) {
            if (isActive) {
              popupEl.classList.add('active');
            } else {
              popupEl.classList.remove('active');
            }
          }
        }
      }
    });

    // Dynamic terrain exaggeration: "虚实结合"
    if (!mapRef.current) return;
    const map = mapRef.current;

    // Remove previous spotlight layer if exists
    if (spotlightLayerIdRef.current) {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-call
      if (map.getLayer(spotlightLayerIdRef.current)) {
        // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-call
        map.removeLayer(spotlightLayerIdRef.current);
      }
      spotlightLayerIdRef.current = null;
    }

    if (activeSiteId) {
      // 实：地形生长动画 — 与 flyTo 同步拔起山脉
      animateTerrainTo(2.5, 1600);

      // 添加局部光影层（仅聚焦时显示，中心金光 + 深暗阴影）
      const activeSite = sites.find(s => s.id === activeSiteId);
      if (activeSite) {
        const layerId = `spotlight-${activeSiteId}`;
        spotlightLayerIdRef.current = layerId;

        // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-call
        (map as any).addLayer({
          id: layerId,
          type: "hillshade",
          source: "dem",
          paint: {
            "hillshade-exaggeration": 0.85,
            "hillshade-shadow-color": "rgba(0, 0, 0, 0.92)",
            "hillshade-highlight-color": "rgba(212, 175, 55, 0.18)",
            "hillshade-accent-color": "rgba(60, 50, 40, 0.25)",
            "hillshade-illumination-direction": 315,
            "hillshade-illumination-anchor": "viewport",
          },
        });
      }
    } else {
      // 虚：平滑收回地形
      animateTerrainTo(0.1, 900);
    }
  }, [activeSiteId, sites]);

  // ── Fly to active site, offset for panel ──────────────────
  useEffect(() => {
    if (!mapRef.current) return;
    const map = mapRef.current;

    if (!activeSiteId) {
      // 虚：取消选中时平滑收回倾角与方位角
      // eslint-disable-next-line @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access
      (map as any).easeTo({ pitch: 5, bearing: 0, zoom: 6, duration: 1100 });
      return;
    }

    const site = sites.find((s) => s.id === activeSiteId);
    if (!site) return;

    // 实：足够高的 zoom 才能看见峰体，bearing 给出仰望的透视深度
    // eslint-disable-next-line @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access
    (map as any).flyTo({
      center: [site.coordinates[1], site.coordinates[0]],
      zoom: 9.5,
      pitch: 68,
      bearing: 15,
      duration: 2000,
      easing: (t: number) => t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t,
    });

    // After fly completes, shift left so site is centered in visible area
    setTimeout(() => {
      if (!mapRef.current) return;
      if (panelOpenRef.current) {
        const mapWidth = (mapRef.current as any).getContainer().clientWidth;
        (mapRef.current as any).panBy([-mapWidth * 0.31, 0], { duration: 600 });
      }
    }, 1600);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeSiteId]);

  // ── Re-offset when panel open/close ─────────────────────
  useEffect(() => {
    if (!mapRef.current) return;
    mapRef.current.resize();
  }, [panelOpen]);

  return (
    <div style={{ position: "absolute", inset: 0 }}>
      <div ref={containerRef} style={{ width: "100%", height: "100%" }} />

      {/* Scanlines + vignette overlay */}
      <div
        className="scanlines vignette"
        style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: 500 }}
      />

      {/* Attribution */}
      <div
        className="absolute bottom-2 right-2 z-[1000] opacity-20 hover:opacity-60 transition-opacity"
        style={{
          fontFamily: "JetBrains Mono, monospace",
          fontSize: "8px",
          color: "#D3C4A5",
          letterSpacing: "0.06em",
        }}
      >
        © Esri · USGS · NOAA
      </div>
    </div>
  );
}
