"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { SacredSite } from "@/lib/types";
import * as GeoTIFF from "geotiff";

interface LocalDEMVisualizationProps {
  sites: SacredSite[];
  activeSiteId: string | null;
  onSiteSelect: (site: SacredSite) => void;
}

export default function LocalDEMVisualization({
  sites: _sites,
  activeSiteId: _activeSiteId,
  onSiteSelect: _onSiteSelect,
}: LocalDEMVisualizationProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (!containerRef.current) return;

    let scene: THREE.Scene;
    let camera: THREE.PerspectiveCamera;
    let renderer: THREE.WebGLRenderer;
    let controls: OrbitControls;
    let animationId: number;

    async function init() {
      try {
        setIsLoading(true);
        setProgress(10);
        console.log("[LocalDEM] Loading OVR file...");

        // 加载DEM数据
        const tiff = await GeoTIFF.fromUrl('/tibet_dem.ovr');
        setProgress(30);

        const image = await tiff.getImage(5); // Level 5: 1166×542
        setProgress(50);

        const width = image.getWidth();
        const height = image.getHeight();
        console.log("[LocalDEM] Image size:", width, "x", height);

        const rasters = await image.readRasters();
        const elevationData = rasters[0] as Int16Array;
        setProgress(70);

        // 计算高程范围
        let minElev = Infinity, maxElev = -Infinity;
        for (let i = 0; i < elevationData.length; i++) {
          const v = elevationData[i];
          if (v > -9999 && v < 10000) {
            if (v < minElev) minElev = v;
            if (v > maxElev) maxElev = v;
          }
        }
        console.log("[LocalDEM] Elevation range:", minElev, "-", maxElev);

        // 创建Three.js场景
        scene = new THREE.Scene();
        scene.background = new THREE.Color(0x1a2332);
        scene.fog = new THREE.Fog(0x1a2332, 10, 50);

        // 相机
        camera = new THREE.PerspectiveCamera(
          60,
          containerRef.current!.clientWidth / containerRef.current!.clientHeight,
          0.1,
          1000
        );
        camera.position.set(0, 5, 10);
        camera.lookAt(0, 0, 0);

        // 渲染器
        renderer = new THREE.WebGLRenderer({ antialias: true });
        renderer.setSize(containerRef.current!.clientWidth, containerRef.current!.clientHeight);
        renderer.setPixelRatio(window.devicePixelRatio);
        containerRef.current!.appendChild(renderer.domElement);

        // 控制器
        controls = new OrbitControls(camera, renderer.domElement);
        controls.enableDamping = true;
        controls.dampingFactor = 0.05;

        // 降采样以提高性能 - 使用更低的分辨率
        const sampleRate = 4; // 每4个像素取1个
        const sampledWidth = Math.floor(width / sampleRate);
        const sampledHeight = Math.floor(height / sampleRate);

        console.log("[LocalDEM] Sampled size:", sampledWidth, "x", sampledHeight);

        // 创建地形网格
        const geometry = new THREE.PlaneGeometry(20, 10, sampledWidth - 1, sampledHeight - 1);
        const vertices = geometry.attributes.position.array as Float32Array;

        // 应用高程数据
        const elevationScale = 0.005; // 高程缩放因子
        for (let y = 0; y < sampledHeight; y++) {
          for (let x = 0; x < sampledWidth; x++) {
            const origX = x * sampleRate;
            const origY = y * sampleRate;
            const dataIdx = origY * width + origX;
            const vertIdx = y * sampledWidth + x;

            const elevation = elevationData[dataIdx];
            if (elevation > -9999 && elevation < 10000) {
              vertices[vertIdx * 3 + 2] = elevation * elevationScale;
            }
          }
        }

        geometry.computeVertexNormals();
        geometry.attributes.position.needsUpdate = true;

        // 材质
        const material = new THREE.MeshStandardMaterial({
          color: 0xb4a078,
          roughness: 0.8,
          metalness: 0.2,
          flatShading: false,
        });

        const mesh = new THREE.Mesh(geometry, material);
        mesh.rotation.x = -Math.PI / 2; // 旋转使其水平
        scene.add(mesh);

        // 光照
        const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
        scene.add(ambientLight);

        const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
        directionalLight.position.set(5, 10, 5);
        scene.add(directionalLight);

        // 网格辅助线
        const gridHelper = new THREE.GridHelper(20, 20, 0x444444, 0x222222);
        scene.add(gridHelper);

        setProgress(100);
        setIsLoading(false);
        console.log("[LocalDEM] Rendering started");

        // 动画循环
        function animate() {
          animationId = requestAnimationFrame(animate);
          controls.update();
          renderer.render(scene, camera);
        }
        animate();

        // 窗口大小调整
        function handleResize() {
          if (!containerRef.current) return;
          camera.aspect = containerRef.current.clientWidth / containerRef.current.clientHeight;
          camera.updateProjectionMatrix();
          renderer.setSize(containerRef.current.clientWidth, containerRef.current.clientHeight);
        }
        window.addEventListener('resize', handleResize);

        return () => {
          window.removeEventListener('resize', handleResize);
        };

      } catch (err) {
        console.error("[LocalDEM] Error:", err);
        setError(err instanceof Error ? err.message : 'Failed to load DEM');
        setIsLoading(false);
      }
    }

    init();

    return () => {
      if (animationId) {
        cancelAnimationFrame(animationId);
      }
      if (renderer) {
        renderer.dispose();
      }
      if (containerRef.current && renderer && renderer.domElement.parentNode === containerRef.current) {
        containerRef.current.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div ref={containerRef} className="relative w-full h-full">
      {isLoading && (
        <div className="absolute inset-0 flex items-center justify-center text-white z-10 pointer-events-none">
          <div className="text-center bg-black/70 backdrop-blur-md p-8 rounded-lg border border-amber-500/30">
            <div className="text-2xl mb-3 text-amber-400 font-serif">བར་དོ།</div>
            <div className="text-lg mb-4 text-amber-300">加载西藏 DEM 数据</div>
            <div className="w-64 h-2 bg-gray-700 rounded-full overflow-hidden mb-2">
              <div
                className="h-full bg-amber-400 transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
            <div className="text-sm text-gray-400">{progress}%</div>
          </div>
        </div>
      )}

      {error && (
        <div className="absolute inset-0 flex items-center justify-center text-white z-10">
          <div className="text-center bg-red-900/70 backdrop-blur-md p-8 rounded-lg border border-red-500/30">
            <div className="text-xl mb-2 text-red-300">加载失败</div>
            <div className="text-sm text-gray-300">{error}</div>
          </div>
        </div>
      )}
    </div>
  );
}
