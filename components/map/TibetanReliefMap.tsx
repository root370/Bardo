"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { SacredSite } from "@/lib/types";

interface TibetanReliefMapProps {
  sites: SacredSite[];
  activeSiteId: string | null;
  onSiteSelect: (site: SacredSite) => void;
}

interface DemAsset {
  width: number;
  height: number;
  bounds: [number, number, number, number];
  raw: Float32Array;
  normalized: Float32Array;
  texture: THREE.CanvasTexture;
}

const PAPER = "#D5B996";
const TERRAIN_WIDTH = 22;
const TERRAIN_HEIGHT = 10.2;
const ELEVATION_SCALE = 1.7;

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value));
}

function quantile(sorted: number[], q: number) {
  if (sorted.length === 0) return 0;
  const idx = clamp(Math.floor((sorted.length - 1) * q), 0, sorted.length - 1);
  return sorted[idx];
}

function mix(a: [number, number, number], b: [number, number, number], t: number): [number, number, number] {
  const safe = clamp(t, 0, 1);
  return [
    Math.round(a[0] + (b[0] - a[0]) * safe),
    Math.round(a[1] + (b[1] - a[1]) * safe),
    Math.round(a[2] + (b[2] - a[2]) * safe),
  ];
}

function terrainColor(t: number): [number, number, number] {
  if (t < 0.12) return mix([166, 105, 57], [124, 119, 70], t / 0.12);
  if (t < 0.34) return mix([124, 119, 70], [59, 122, 88], (t - 0.12) / 0.22);
  if (t < 0.62) return mix([59, 122, 88], [25, 92, 96], (t - 0.34) / 0.28);
  if (t < 0.84) return mix([25, 92, 96], [20, 62, 105], (t - 0.62) / 0.22);
  return mix([20, 62, 105], [235, 226, 205], (t - 0.84) / 0.16);
}

function smooth(raw: Float32Array, width: number, height: number, passes = 2) {
  let current = new Float32Array(raw);
  const idx = (x: number, y: number) => y * width + x;

  for (let pass = 0; pass < passes; pass++) {
    const next = new Float32Array(current.length);
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        let sum = 0;
        let weight = 0;
        for (let oy = -1; oy <= 1; oy++) {
          for (let ox = -1; ox <= 1; ox++) {
            const sx = clamp(x + ox, 0, width - 1);
            const sy = clamp(y + oy, 0, height - 1);
            const value = current[idx(sx, sy)];
            if (!Number.isFinite(value) || value <= 0) continue;
            const w = ox === 0 && oy === 0 ? 4 : 1;
            sum += value * w;
            weight += w;
          }
        }
        const own = current[idx(x, y)];
        next[idx(x, y)] = weight > 0 ? sum / weight : own;
      }
    }
    current = next;
  }

  return current;
}

function paperNoise(x: number, y: number) {
  const raw = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
  return raw - Math.floor(raw);
}

function createTexture(width: number, height: number, raw: Float32Array, normalized: Float32Array) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("浏览器不支持 Canvas");

  const image = ctx.createImageData(width, height);
  const idx = (x: number, y: number) => y * width + x;
  const sample = (x: number, y: number) => {
    const sx = clamp(x, 0, width - 1);
    const sy = clamp(y, 0, height - 1);
    const value = raw[idx(sx, sy)];
    return Number.isFinite(value) && value > 0 ? value : NaN;
  };

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const p = idx(x, y) * 4;
      const n = normalized[idx(x, y)];
      const rawValue = raw[idx(x, y)];
      if (!Number.isFinite(rawValue) || rawValue <= 0) {
        image.data[p] = 213;
        image.data[p + 1] = 185;
        image.data[p + 2] = 150;
        image.data[p + 3] = 255;
        continue;
      }

      const left = sample(x - 1, y);
      const right = sample(x + 1, y);
      const up = sample(x, y - 1);
      const down = sample(x, y + 1);
      const value = sample(x, y);
      const dx = (Number.isFinite(right) ? right : value) - (Number.isFinite(left) ? left : value);
      const dy = (Number.isFinite(down) ? down : value) - (Number.isFinite(up) ? up : value);
      const slope = clamp((Math.abs(dx) + Math.abs(dy)) / 720, 0, 1);
      const light = clamp(0.78 + (-dx * 0.002 + -dy * 0.00135), 0.28, 1.28);
      const ridgeInk = Math.pow(slope, 0.55) * 0.48;
      const snowLift = Math.pow(n, 5) * 38;
      const noise = (paperNoise(x * 0.72, y * 0.72) - 0.5) * 8;
      let [r, g, b] = terrainColor(n);

      r = Math.round(r * light - ridgeInk * 46 + snowLift + noise);
      g = Math.round(g * light - ridgeInk * 54 + snowLift + noise);
      b = Math.round(b * light - ridgeInk * 62 + snowLift + noise);

      image.data[p] = clamp(r, 0, 255);
      image.data[p + 1] = clamp(g, 0, 255);
      image.data[p + 2] = clamp(b, 0, 255);
      image.data[p + 3] = 255;
    }
  }

  ctx.putImageData(image, 0, 0);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  texture.needsUpdate = true;
  return texture;
}

async function loadDemAsset() {
  const response = await fetch("/api/dem-data?target=320");
  if (!response.ok) throw new Error("无法读取 DEM 数据");

  const width = parseInt(response.headers.get("X-DEM-Width") ?? "0", 10);
  const height = parseInt(response.headers.get("X-DEM-Height") ?? "0", 10);
  const bounds = (response.headers.get("X-DEM-Bounds") ?? "78,27,99,36.5").split(",").map(Number) as [
    number,
    number,
    number,
    number,
  ];
  if (!width || !height) throw new Error("DEM 尺寸信息缺失");

  const source = new Float32Array(await response.arrayBuffer());
  const raw = smooth(source, width, height, 2);
  const sorted = Array.from(raw).filter((v) => Number.isFinite(v) && v > 0).sort((a, b) => a - b);
  const low = quantile(sorted, 0.03);
  const high = quantile(sorted, 0.985);
  const span = Math.max(1, high - low);
  const normalized = new Float32Array(raw.length);

  for (let i = 0; i < raw.length; i++) {
    const value = raw[i];
    normalized[i] = Number.isFinite(value) && value > 0 ? Math.pow(clamp((value - low) / span, 0, 1), 0.82) : 0.02;
  }

  return {
    width,
    height,
    bounds,
    raw,
    normalized,
    texture: createTexture(width, height, raw, normalized),
  };
}

function makeLabelTexture(text: string, active: boolean) {
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("浏览器不支持 Canvas");
  const fontSize = 26;
  ctx.font = `${fontSize}px serif`;
  const metrics = ctx.measureText(text);
  canvas.width = Math.ceil(metrics.width + 38);
  canvas.height = 48;
  ctx.font = `${fontSize}px serif`;
  ctx.fillStyle = active ? "rgba(236,204,133,0.92)" : "rgba(38,27,16,0.64)";
  ctx.strokeStyle = active ? "rgba(255,244,208,0.96)" : "rgba(221,181,107,0.62)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(1, 7, canvas.width - 2, 34, 8);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = active ? "rgba(54,34,13,0.96)" : "rgba(244,230,199,0.92)";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, canvas.width / 2, 24);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

export default function TibetanReliefMap({ sites, activeSiteId, onSiteSelect }: TibetanReliefMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const assetRef = useRef<DemAsset | null>(null);
  const markerGroupRef = useRef<THREE.Group | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const raycasterRef = useRef(new THREE.Raycaster());
  const pointerRef = useRef(new THREE.Vector2());
  const onSiteSelectRef = useRef(onSiteSelect);
  const sitesRef = useRef(sites);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    onSiteSelectRef.current = onSiteSelect;
  }, [onSiteSelect]);

  useEffect(() => {
    sitesRef.current = sites;
  }, [sites]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const host = container;

    let renderer: THREE.WebGLRenderer | null = null;
    let controls: OrbitControls | null = null;
    let removeResizeListener: (() => void) | null = null;
    let removeControlListener: (() => void) | null = null;
    let frame = 0;
    let disposed = false;

    function terrainPosition(asset: DemAsset, lng: number, lat: number) {
      const [minLng, minLat, maxLng, maxLat] = asset.bounds;
      const xRatio = (lng - minLng) / (maxLng - minLng);
      const yRatio = (maxLat - lat) / (maxLat - minLat);
      const gridX = clamp(Math.round(xRatio * (asset.width - 1)), 0, asset.width - 1);
      const gridY = clamp(Math.round(yRatio * (asset.height - 1)), 0, asset.height - 1);
      const h = asset.normalized[gridY * asset.width + gridX];
      return {
        x: (xRatio - 0.5) * TERRAIN_WIDTH,
        y: Number.isFinite(h) ? h * ELEVATION_SCALE + 0.12 : 0.12,
        z: (yRatio - 0.5) * TERRAIN_HEIGHT,
      };
    }

    function refreshMarkers() {
      const scene = sceneRef.current;
      const asset = assetRef.current;
      const group = markerGroupRef.current;
      if (!scene || !asset || !group) return;

      group.clear();
      const [minLng, minLat, maxLng, maxLat] = asset.bounds;
      for (const site of sitesRef.current) {
        const lng = site.coordinates[1];
        const lat = site.coordinates[0];
        if (lng < minLng || lng > maxLng || lat < minLat || lat > maxLat) continue;

        const active = site.id === activeSiteId;
        const pos = terrainPosition(asset, lng, lat);
        const dot = new THREE.Mesh(
          new THREE.SphereGeometry(active ? 0.105 : 0.075, 16, 16),
          new THREE.MeshBasicMaterial({ color: active ? 0xf1c66f : 0xd99a45 })
        );
        dot.position.set(pos.x, pos.y + 0.12, pos.z);
        dot.userData.siteId = site.id;
        group.add(dot);

        if (active) {
          const label = new THREE.Sprite(
            new THREE.SpriteMaterial({
              map: makeLabelTexture(site.name.chinese, active),
              transparent: true,
              depthTest: false,
            })
          );
          label.position.set(pos.x, pos.y + 0.55, pos.z);
          label.scale.set(1.35, 0.36, 1);
          label.userData.siteId = site.id;
          group.add(label);
        }
      }
    }

    async function init() {
      try {
        setIsLoading(true);
        const asset = await loadDemAsset();
        if (disposed) return;
        assetRef.current = asset;

        const scene = new THREE.Scene();
        scene.background = new THREE.Color(PAPER);
        scene.fog = new THREE.Fog(new THREE.Color(PAPER), 18, 34);
        sceneRef.current = scene;

        const width = host.clientWidth;
        const height = host.clientHeight;
        const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 80);
        camera.position.set(0, 9, 14);
        camera.lookAt(0, 0, 0);
        cameraRef.current = camera;

        renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, preserveDrawingBuffer: true });
        renderer.setSize(width, height);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.35));
        renderer.outputColorSpace = THREE.SRGBColorSpace;
        host.appendChild(renderer.domElement);

        controls = new OrbitControls(camera, renderer.domElement);
        controls.enableDamping = false;
        controls.minDistance = 5.5;
        controls.maxDistance = 24;
        controls.maxPolarAngle = Math.PI / 2.08;
        controls.target.set(0, 0.45, 0);
        const renderScene = () => {
          if (!renderer || disposed) return;
          renderer.render(scene, camera);
        };
        controls.addEventListener("change", renderScene);
        removeControlListener = () => controls?.removeEventListener("change", renderScene);

        const planeW = TERRAIN_WIDTH;
        const planeH = TERRAIN_HEIGHT;
        const segW = asset.width - 1;
        const segH = asset.height - 1;
        const geometry = new THREE.PlaneGeometry(planeW, planeH, segW, segH);
        const positions = geometry.attributes.position.array as Float32Array;
        for (let y = 0; y < asset.height; y++) {
          for (let x = 0; x < asset.width; x++) {
            const vertex = y * asset.width + x;
            const h = asset.normalized[y * asset.width + x];
            positions[vertex * 3 + 2] = Number.isFinite(h) ? h * ELEVATION_SCALE : 0;
          }
        }
        geometry.computeVertexNormals();
        geometry.attributes.position.needsUpdate = true;

        const material = new THREE.MeshStandardMaterial({
          map: asset.texture,
          roughness: 0.94,
          metalness: 0,
          side: THREE.FrontSide,
        });

        const terrain = new THREE.Mesh(geometry, material);
        terrain.rotation.x = -Math.PI / 2;
        terrain.receiveShadow = true;
        scene.add(terrain);

        const markerGroup = new THREE.Group();
        markerGroupRef.current = markerGroup;
        scene.add(markerGroup);
        refreshMarkers();

        scene.add(new THREE.HemisphereLight(0xf6ecd7, 0x35565d, 1.35));
        const key = new THREE.DirectionalLight(0xfff3d5, 2.4);
        key.position.set(-4, 8, 6);
        scene.add(key);
        const rim = new THREE.DirectionalLight(0x7fb4c6, 0.8);
        rim.position.set(6, 4, -5);
        scene.add(rim);

        function resize() {
          if (!renderer) return;
          const nextW = host.clientWidth;
          const nextH = host.clientHeight;
          camera.aspect = nextW / nextH;
          camera.updateProjectionMatrix();
          renderer.setSize(nextW, nextH);
          renderScene();
        }
        window.addEventListener("resize", resize);
        removeResizeListener = () => window.removeEventListener("resize", resize);

        renderer.domElement.addEventListener("click", (event) => {
          const rect = renderer?.domElement.getBoundingClientRect();
          const cameraNow = cameraRef.current;
          const markerGroupNow = markerGroupRef.current;
          if (!rect || !cameraNow || !markerGroupNow) return;
          pointerRef.current.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
          pointerRef.current.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
          raycasterRef.current.setFromCamera(pointerRef.current, cameraNow);
          const hits = raycasterRef.current.intersectObjects(markerGroupNow.children, true);
          const siteId = hits[0]?.object.userData.siteId as string | undefined;
          const site = siteId ? sitesRef.current.find((item) => item.id === siteId) : undefined;
          if (site) onSiteSelectRef.current(site);
        });

        setIsLoading(false);
        renderScene();
      } catch (err) {
        if (!disposed) {
          setError(err instanceof Error ? err.message : "3D DEM 地图生成失败");
          setIsLoading(false);
        }
      }
    }

    void init();

    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      removeResizeListener?.();
      removeControlListener?.();
      controls?.dispose();
      renderer?.dispose();
      if (renderer?.domElement.parentElement === host) {
        host.removeChild(renderer.domElement);
      }
      sceneRef.current = null;
      assetRef.current = null;
      markerGroupRef.current = null;
      cameraRef.current = null;
    };
  }, [activeSiteId]);

  return (
    <div className="relative h-full w-full overflow-hidden" style={{ background: PAPER }}>
      <div ref={containerRef} className="absolute inset-0" />
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 260 260' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.72' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.28'/%3E%3C/svg%3E\")",
          backgroundSize: "260px 260px",
          mixBlendMode: "multiply",
          opacity: 0.12,
        }}
      />

      <div className="pointer-events-none absolute left-1/2 top-7 -translate-x-1/2 text-center">
        <div
          className="px-8 py-3"
          style={{
            background: "rgba(231, 199, 145, 0.62)",
            border: "1px solid rgba(111, 76, 34, 0.18)",
            boxShadow: "0 14px 36px rgba(62, 41, 18, 0.14)",
          }}
        >
          <div style={{ fontFamily: "var(--font-serif)", fontSize: 28, fontWeight: 700, color: "rgba(58,38,16,0.9)" }}>
            藏地山河
          </div>
          <div style={{ marginTop: 4, fontFamily: "var(--font-mono)", fontSize: 9, color: "rgba(92,66,36,0.66)" }}>
            3D DEM RELIEF ARCHIVE
          </div>
        </div>
      </div>

      {isLoading && (
        <div className="absolute inset-0 flex items-center justify-center bg-[#d5b996]/70 text-amber-950/70">
          <div className="border border-amber-950/15 bg-[#e6c995]/70 px-6 py-4 text-sm shadow-[0_16px_40px_rgba(76,50,20,0.14)]">
            正在生成三维山脉...
          </div>
        </div>
      )}

      {error && (
        <div className="absolute inset-0 flex items-center justify-center bg-[#d5b996]/80 text-red-900">
          <div className="border border-red-900/20 bg-red-100/70 px-6 py-4 text-sm">{error}</div>
        </div>
      )}
    </div>
  );
}
