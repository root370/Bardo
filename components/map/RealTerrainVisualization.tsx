"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { fromUrl } from "geotiff";
import { SacredSite } from "@/lib/types";

interface RealTerrainVisualizationProps {
  sites: SacredSite[];
  activeSiteId: string | null;
  onSiteSelect: (site: SacredSite) => void;
}

export default function RealTerrainVisualization({
  sites,
  activeSiteId,
  onSiteSelect,
}: RealTerrainVisualizationProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    let scene: THREE.Scene;
    let camera: THREE.PerspectiveCamera;
    let renderer: THREE.WebGLRenderer;
    let animationId: number;

    const init = async () => {
      try {
        console.log('[RealTerrain] Loading DEM data...');

        // 加载 GeoTIFF
        const tiff = await fromUrl('/YJdem.tif');
        const image = await tiff.getImage();
        const width = image.getWidth();
        const height = image.getHeight();
        const data = await image.readRasters();

        console.log('[RealTerrain] DEM loaded:', width, 'x', height);
        console.log('[RealTerrain] Data type:', data[0].constructor.name);

        // 获取高程数据（第一个波段）
        const elevationData = data[0] as Float32Array | Uint16Array;

        // 找出最小和最大高程
        let minElev = Infinity;
        let maxElev = -Infinity;
        for (let i = 0; i < elevationData.length; i++) {
          const val = elevationData[i];
          if (val > -9999 && val < 9999) { // 过滤无效值
            if (val < minElev) minElev = val;
            if (val > maxElev) maxElev = val;
          }
        }

        console.log('[RealTerrain] Elevation range:', minElev, 'to', maxElev);

        // 创建场景
        scene = new THREE.Scene();
        scene.background = new THREE.Color(0x87ceeb); // 天空蓝
        scene.fog = new THREE.Fog(0x87ceeb, 50, 200);

        // 创建相机
        camera = new THREE.PerspectiveCamera(
          60,
          window.innerWidth / window.innerHeight,
          0.1,
          1000
        );
        camera.position.set(0, 50, 100);
        camera.lookAt(0, 0, 0);

        // 创建渲染器
        renderer = new THREE.WebGLRenderer({ antialias: true });
        renderer.setSize(window.innerWidth, window.innerHeight);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        containerRef.current!.appendChild(renderer.domElement);

        // 添加光照
        const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
        scene.add(ambientLight);

        const sunLight = new THREE.DirectionalLight(0xffffff, 0.8);
        sunLight.position.set(50, 100, 50);
        scene.add(sunLight);

        // 降采样以提高性能（每4个像素取1个）
        const sampleRate = 4;
        const sampledWidth = Math.floor(width / sampleRate);
        const sampledHeight = Math.floor(height / sampleRate);

        console.log('[RealTerrain] Creating geometry:', sampledWidth, 'x', sampledHeight);

        // 创建地形几何体
        const geometry = new THREE.PlaneGeometry(
          100,
          100 * (height / width),
          sampledWidth - 1,
          sampledHeight - 1
        );

        const positions = geometry.attributes.position;
        const colors = new Float32Array(positions.count * 3);

        // 设置高度和颜色
        for (let y = 0; y < sampledHeight; y++) {
          for (let x = 0; x < sampledWidth; x++) {
            const i = y * sampledWidth + x;

            // 从原始数据中采样
            const origX = x * sampleRate;
            const origY = y * sampleRate;
            const dataIndex = origY * width + origX;

            let elevation = elevationData[dataIndex];

            // 处理无效值
            if (elevation < -9999 || elevation > 9999) {
              elevation = minElev;
            }

            // 归一化高程 (0-1)
            const normalizedHeight = (elevation - minElev) / (maxElev - minElev);

            // 设置 Z 坐标（高度）
            const heightScale = 20; // 高度夸张系数
            positions.setZ(i, normalizedHeight * heightScale);

            // 根据高度设置颜色
            const color = new THREE.Color();
            if (normalizedHeight < 0.3) {
              // 低地 - 绿色
              color.lerpColors(
                new THREE.Color(0x2d5016),
                new THREE.Color(0x4a7c2c),
                normalizedHeight / 0.3
              );
            } else if (normalizedHeight < 0.6) {
              // 中等高度 - 黄绿到棕色
              const t = (normalizedHeight - 0.3) / 0.3;
              color.lerpColors(
                new THREE.Color(0x6b8e23),
                new THREE.Color(0x8b7355),
                t
              );
            } else if (normalizedHeight < 0.8) {
              // 高山 - 棕色到灰色
              const t = (normalizedHeight - 0.6) / 0.2;
              color.lerpColors(
                new THREE.Color(0x8b7355),
                new THREE.Color(0xa0a0a0),
                t
              );
            } else {
              // 雪山 - 白色
              const t = (normalizedHeight - 0.8) / 0.2;
              color.lerpColors(
                new THREE.Color(0xa0a0a0),
                new THREE.Color(0xffffff),
                t
              );
            }

            colors[i * 3] = color.r;
            colors[i * 3 + 1] = color.g;
            colors[i * 3 + 2] = color.b;
          }
        }

        geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
        geometry.computeVertexNormals();

        // 创建材质
        const material = new THREE.MeshStandardMaterial({
          vertexColors: true,
          flatShading: false,
          side: THREE.DoubleSide,
        });

        // 创建地形网格
        const terrain = new THREE.Mesh(geometry, material);
        terrain.rotation.x = -Math.PI / 2;
        scene.add(terrain);

        console.log('[RealTerrain] Terrain created successfully');
        setLoading(false);

        // 动画循环
        const animate = () => {
          animationId = requestAnimationFrame(animate);

          // 缓慢旋转相机
          const time = Date.now() * 0.0001;
          camera.position.x = Math.cos(time) * 100;
          camera.position.z = Math.sin(time) * 100;
          camera.lookAt(0, 0, 0);

          renderer.render(scene, camera);
        };

        animate();

        // 窗口缩放处理
        const handleResize = () => {
          camera.aspect = window.innerWidth / window.innerHeight;
          camera.updateProjectionMatrix();
          renderer.setSize(window.innerWidth, window.innerHeight);
        };
        window.addEventListener('resize', handleResize);

        return () => {
          window.removeEventListener('resize', handleResize);
          if (animationId) cancelAnimationFrame(animationId);
          if (containerRef.current && renderer.domElement) {
            containerRef.current.removeChild(renderer.domElement);
          }
          renderer.dispose();
          geometry.dispose();
          material.dispose();
        };

      } catch (err) {
        console.error('[RealTerrain] Error:', err);
        setError(err instanceof Error ? err.message : 'Failed to load terrain');
        setLoading(false);
      }
    };

    init();
  }, []);

  if (loading) {
    return (
      <div className="absolute inset-0 flex items-center justify-center bg-black text-white">
        <div className="text-center">
          <div className="text-xl mb-2">加载雅鲁藏布江地形数据...</div>
          <div className="text-sm opacity-60">Loading DEM data</div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="absolute inset-0 flex items-center justify-center bg-black text-white">
        <div className="text-center">
          <div className="text-xl mb-2 text-red-500">加载失败</div>
          <div className="text-sm opacity-60">{error}</div>
        </div>
      </div>
    );
  }

  return <div ref={containerRef} className="absolute inset-0" />;
}
