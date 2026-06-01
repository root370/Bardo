"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { SacredSite } from "@/lib/types";

interface ChineseStyleDEMProps {
  sites: SacredSite[];
  activeSiteId: string | null;
  onSiteSelect: (site: SacredSite) => void;
}

// 地理包围盒 - 扩大以包含所有藏区地标
const MAP_BOUNDS = {
  w: 78.0,   // 西
  e: 103.0,  // 东 (扩大到103以包含拉卜楞寺)
  s: 26.0,   // 南
  n: 37.0,   // 北
};

export default function ChineseStyleDEM({
  sites,
  activeSiteId,
  onSiteSelect,
}: ChineseStyleDEMProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const markersRef = useRef<HTMLDivElement>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (!containerRef.current) return;

    let scene: THREE.Scene;
    let camera: THREE.PerspectiveCamera;
    let renderer: THREE.WebGLRenderer;
    let controls: OrbitControls;
    let animationId: number;
    let terrain: THREE.Mesh;
    let targetCameraPos = new THREE.Vector3();
    let targetControlsTarget = new THREE.Vector3();
    let isAnimating = false;

    async function loadHeightmapFromPNG(url: string) {
      return new Promise<{
        width: number;
        height: number;
        heights: Float32Array;
        alphaMask: Float32Array;
        minHeight: number;
        maxHeight: number;
      }>((resolve, reject) => {
        const img = new Image();
        img.crossOrigin = "anonymous";
        img.onload = () => {
          const canvas = document.createElement("canvas");
          canvas.width = img.width;
          canvas.height = img.height;
          const ctx = canvas.getContext("2d")!;
          ctx.drawImage(img, 0, 0);

          const imageData = ctx.getImageData(0, 0, img.width, img.height);
          const pixels = imageData.data;

          const heights = new Float32Array(img.width * img.height);
          const alphaMask = new Float32Array(img.width * img.height);

          let minHeight = Infinity;
          let maxHeight = -Infinity;

          // 第一遍：读取高度和alpha mask
          for (let i = 0; i < img.width * img.height; i++) {
            const r = pixels[i * 4];
            const a = pixels[i * 4 + 3];

            if (a < 128) {
              // 透明区域
              alphaMask[i] = 0.0;
              heights[i] = 0;
            } else {
              // 有效陆地
              alphaMask[i] = 1.0;
              const height = r / 255.0; // 归一化到 0-1
              heights[i] = height;
              if (height < minHeight) minHeight = height;
              if (height > maxHeight) maxHeight = height;
            }
          }

          // 第二遍：3x3高斯平滑（仅对有效陆地）
          const smoothed = new Float32Array(heights.length);
          const kernel = [
            1, 2, 1,
            2, 4, 2,
            1, 2, 1
          ];
          const kernelSum = 16;

          for (let y = 0; y < img.height; y++) {
            for (let x = 0; x < img.width; x++) {
              const idx = y * img.width + x;

              if (alphaMask[idx] < 0.5) {
                smoothed[idx] = heights[idx];
                continue;
              }

              let sum = 0;
              let weightSum = 0;

              for (let ky = -1; ky <= 1; ky++) {
                for (let kx = -1; kx <= 1; kx++) {
                  const nx = x + kx;
                  const ny = y + ky;

                  if (nx >= 0 && nx < img.width && ny >= 0 && ny < img.height) {
                    const nidx = ny * img.width + nx;
                    if (alphaMask[nidx] > 0.5) {
                      const weight = kernel[(ky + 1) * 3 + (kx + 1)];
                      sum += heights[nidx] * weight;
                      weightSum += weight;
                    }
                  }
                }
              }

              smoothed[idx] = weightSum > 0 ? sum / weightSum : heights[idx];
            }
          }

          resolve({
            width: img.width,
            height: img.height,
            heights: smoothed,
            alphaMask,
            minHeight,
            maxHeight,
          });
        };
        img.onerror = reject;
        img.src = url;
      });
    }

    async function init() {
      try {
        setIsLoading(true);
        setProgress(10);

        // 加载PNG高程图
        const heightmapData = await loadHeightmapFromPNG("/tibet_heightmap.png");
        setProgress(40);

        console.log("[ChineseStyleDEM] Heightmap loaded:", {
          size: `${heightmapData.width}x${heightmapData.height}`,
          heightRange: `${heightmapData.minHeight.toFixed(3)} - ${heightmapData.maxHeight.toFixed(3)}`,
        });

        // 创建场景
        scene = new THREE.Scene();
        scene.background = new THREE.Color(0x0a1929);
        scene.fog = new THREE.Fog(0x0a1929, 15, 40);

        // 相机
        const aspect = containerRef.current!.clientWidth / containerRef.current!.clientHeight;
        camera = new THREE.PerspectiveCamera(50, aspect, 0.1, 100);
        camera.position.set(0, 8, 15);
        camera.lookAt(0, 0, 0);

        // 渲染器
        renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
        renderer.setSize(containerRef.current!.clientWidth, containerRef.current!.clientHeight);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        renderer.domElement.style.position = 'absolute';
        renderer.domElement.style.top = '0';
        renderer.domElement.style.left = '0';
        renderer.domElement.style.zIndex = '1'; // 确保canvas在底层
        containerRef.current!.appendChild(renderer.domElement);

        // 控制器
        controls = new OrbitControls(camera, renderer.domElement);
        controls.enableDamping = true;
        controls.dampingFactor = 0.05;
        controls.minDistance = 3;
        controls.maxDistance = 30;
        controls.maxPolarAngle = Math.PI / 2.2;

        setProgress(60);

        // 创建地形几何体
        const aspectRatio = heightmapData.width / heightmapData.height;
        const planeWidth = 20;
        const planeHeight = planeWidth / aspectRatio;
        const segments = 400;

        const geometry = new THREE.PlaneGeometry(
          planeWidth,
          planeHeight,
          Math.min(segments, heightmapData.width - 1),
          Math.min(Math.floor(segments / aspectRatio), heightmapData.height - 1)
        );

        const vertices = geometry.attributes.position.array as Float32Array;
        const segmentsX = geometry.parameters.widthSegments;
        const segmentsY = geometry.parameters.heightSegments;

        // 创建alphaMask属性
        const alphaMaskAttr = new Float32Array(vertices.length / 3);

        // 应用高度数据
        const heightScale = 5.0; // 高度缩放
        for (let y = 0; y <= segmentsY; y++) {
          for (let x = 0; x <= segmentsX; x++) {
            const vertIdx = y * (segmentsX + 1) + x;

            // 映射到原始图片坐标
            const imgX = Math.floor((x / segmentsX) * (heightmapData.width - 1));
            const imgY = Math.floor((y / segmentsY) * (heightmapData.height - 1));
            const dataIdx = imgY * heightmapData.width + imgX;

            const height = heightmapData.heights[dataIdx];
            const alpha = heightmapData.alphaMask[dataIdx];

            vertices[vertIdx * 3 + 2] = height * heightScale;
            alphaMaskAttr[vertIdx] = alpha;
          }
        }

        geometry.setAttribute('alphaMask', new THREE.BufferAttribute(alphaMaskAttr, 1));
        geometry.computeVertexNormals();

        setProgress(80);

        // 青绿山水 Shader Material
        const shaderMaterial = new THREE.ShaderMaterial({
          uniforms: {
            colorWater: { value: new THREE.Color(0x0F3A58) },
            colorLow: { value: new THREE.Color(0x1B5A43) },
            colorMid: { value: new THREE.Color(0x858A3B) },
            colorHigh: { value: new THREE.Color(0xA85D20) },
            colorPeak: { value: new THREE.Color(0xE3C8A4) },
            uMinHeight: { value: heightmapData.minHeight * heightScale },
            uMaxHeight: { value: heightmapData.maxHeight * heightScale },
          },
          vertexShader: `
            attribute float alphaMask;
            varying float vHeight;
            varying vec3 vNormal;
            varying float vAlphaMask;

            void main() {
              vHeight = position.z;
              vNormal = normal;
              vAlphaMask = alphaMask;
              gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
            }
          `,
          fragmentShader: `
            uniform vec3 colorWater;
            uniform vec3 colorLow;
            uniform vec3 colorMid;
            uniform vec3 colorHigh;
            uniform vec3 colorPeak;
            uniform float uMinHeight;
            uniform float uMaxHeight;

            varying float vHeight;
            varying vec3 vNormal;
            varying float vAlphaMask;

            void main() {
              if (vAlphaMask < 0.5) discard;

              float hRatio = clamp((vHeight - uMinHeight) / (uMaxHeight - uMinHeight), 0.0, 1.0);
              vec3 finalColor;

              if (hRatio < 0.15) {
                finalColor = mix(colorWater, colorLow, hRatio / 0.15);
              } else if (hRatio < 0.4) {
                finalColor = mix(colorLow, colorMid, (hRatio - 0.15) / 0.25);
              } else if (hRatio < 0.7) {
                finalColor = mix(colorMid, colorHigh, (hRatio - 0.4) / 0.3);
              } else {
                finalColor = mix(colorHigh, colorPeak, (hRatio - 0.7) / 0.3);
              }

              // 西北光源斜坡阴影 (Hillshade)
              vec3 lightDir = normalize(vec3(-1.0, 1.0, 0.8));
              float hillshade = dot(vNormal, lightDir);
              hillshade = smoothstep(-1.0, 1.0, hillshade) * 0.5 + 0.65;

              gl_FragColor = vec4(finalColor * hillshade, 1.0);
            }
          `,
          side: THREE.DoubleSide,
        });

        terrain = new THREE.Mesh(geometry, shaderMaterial);
        terrain.rotation.x = -Math.PI / 2;
        scene.add(terrain);

        // 存储地形数据供投影使用
        (terrain as any).heightmapData = heightmapData;
        (terrain as any).planeWidth = planeWidth;
        (terrain as any).planeHeight = planeHeight;
        (terrain as any).heightScale = heightScale;

        setProgress(100);
        setIsLoading(false);

        // 动画循环
        function animate() {
          animationId = requestAnimationFrame(animate);

          // 平滑相机运镜
          if (isAnimating) {
            camera.position.lerp(targetCameraPos, 0.05);
            controls.target.lerp(targetControlsTarget, 0.05);

            if (camera.position.distanceTo(targetCameraPos) < 0.01) {
              isAnimating = false;
            }
          }

          controls.update();
          renderer.render(scene, camera);

          // 更新HTML标记位置
          updateMarkers();
        }
        animate();

        // 窗口大小调整
        function handleResize() {
          if (!containerRef.current) return;
          const aspect = containerRef.current.clientWidth / containerRef.current.clientHeight;
          camera.aspect = aspect;
          camera.updateProjectionMatrix();
          renderer.setSize(containerRef.current.clientWidth, containerRef.current.clientHeight);
        }
        window.addEventListener("resize", handleResize);

        return () => {
          window.removeEventListener("resize", handleResize);
        };
      } catch (err) {
        console.error("[ChineseStyleDEM] Error:", err);
        setIsLoading(false);
      }
    }

    // 经纬度投影到3D坐标
    function projectLatLngTo3D(lng: number, lat: number): THREE.Vector3 | null {
      if (!terrain) return null;

      const data = (terrain as any).heightmapData;
      const planeWidth = (terrain as any).planeWidth;
      const planeHeight = (terrain as any).planeHeight;
      const heightScale = (terrain as any).heightScale;

      // 归一化到0-1
      const xRatio = (lng - MAP_BOUNDS.w) / (MAP_BOUNDS.e - MAP_BOUNDS.w);
      const yRatio = (lat - MAP_BOUNDS.s) / (MAP_BOUNDS.n - MAP_BOUNDS.s);

      if (xRatio < 0 || xRatio > 1 || yRatio < 0 || yRatio > 1) {
        console.log(`[ChineseStyleDEM] Out of bounds: lng=${lng}, lat=${lat}, xRatio=${xRatio.toFixed(2)}, yRatio=${yRatio.toFixed(2)}`);
        return null;
      }

      // 映射到平面坐标
      const localX = (xRatio - 0.5) * planeWidth;
      const localY = (yRatio - 0.5) * planeHeight;

      // 查找高度
      const imgX = Math.floor(xRatio * (data.width - 1));
      const imgY = Math.floor(yRatio * (data.height - 1));
      const dataIdx = imgY * data.width + imgX;
      const height = data.heights[dataIdx] * heightScale;

      return new THREE.Vector3(localX, height + 0.3, -localY);
    }

    // 更新HTML标记位置
    function updateMarkers() {
      if (!markersRef.current || !camera || !terrain) return;

      const markers = markersRef.current.children;
      let visibleCount = 0;

      sites.forEach((site, i) => {
        const marker = markers[i] as HTMLElement;
        if (!marker) return;

        // coordinates是 [lat, lng] 格式
        const [lat, lng] = site.coordinates;
        const pos3D = projectLatLngTo3D(lng, lat);

        if (!pos3D) {
          marker.style.display = "none";
          return;
        }

        const projected = pos3D.clone().project(camera);
        const x = (projected.x * 0.5 + 0.5) * containerRef.current!.clientWidth;
        const y = (-projected.y * 0.5 + 0.5) * containerRef.current!.clientHeight;

        // 近大远小
        const distance = camera.position.distanceTo(pos3D);
        const scale = Math.max(0.3, Math.min(1.5, 10 / distance));

        const isVisible = projected.z < 1.1; // 放宽阈值
        marker.style.display = isVisible ? "block" : "none";
        marker.style.left = `${x}px`;
        marker.style.top = `${y}px`;
        marker.style.transform = `translate(-50%, -100%) scale(${scale})`;
        marker.style.opacity = isVisible ? "1" : "0";

        if (isVisible) {
          visibleCount++;
          if (i === 0) {
            console.log(`[ChineseStyleDEM] Marker ${site.name.chinese}: pos3D=(${pos3D.x.toFixed(2)}, ${pos3D.y.toFixed(2)}, ${pos3D.z.toFixed(2)}), screen=(${x.toFixed(0)}, ${y.toFixed(0)}), z=${projected.z.toFixed(2)}`);
          }
        }
      });

      if (visibleCount === 0 && Math.random() < 0.01) {
        console.log("[ChineseStyleDEM] No markers visible");
      }
    }

    // 点击地标运镜
    function flyToSite(site: SacredSite) {
      const [lat, lng] = site.coordinates;
      const pos3D = projectLatLngTo3D(lng, lat);
      if (!pos3D) return;

      targetControlsTarget.copy(pos3D);
      targetCameraPos.set(
        pos3D.x + 3,
        pos3D.y + 4,
        pos3D.z + 5
      );
      isAnimating = true;
      onSiteSelect(site);
    }

    // 初始化标记
    function initMarkers() {
      console.log("[ChineseStyleDEM] initMarkers called, markersRef.current:", markersRef.current);

      if (!markersRef.current) {
        console.error("[ChineseStyleDEM] markersRef.current is null!");
        return;
      }

      markersRef.current.innerHTML = "";
      console.log("[ChineseStyleDEM] Initializing markers for", sites.length, "sites");

      sites.forEach((site, index) => {
        const [lat, lng] = site.coordinates;

        const marker = document.createElement("div");
        marker.className = "site-marker";
        marker.setAttribute('data-site', site.name.chinese);

        // 使用内联样式确保样式生效
        marker.style.position = 'absolute';
        marker.style.pointerEvents = 'auto';
        marker.style.cursor = 'pointer';
        marker.style.minWidth = '40px';
        marker.style.minHeight = '60px';
        marker.style.display = 'block';
        marker.style.zIndex = '1000';
        marker.style.transition = 'transform 0.3s, opacity 0.3s';

        const label = document.createElement("div");
        label.className = "marker-label";
        label.textContent = site.name.chinese;
        label.style.writingMode = 'vertical-rl';
        label.style.fontFamily = 'var(--font-serif)';
        label.style.fontSize = '18px';
        label.style.fontWeight = 'bold';
        label.style.color = '#ffd700';
        label.style.textShadow = '0 0 10px rgba(255, 215, 0, 1), 0 2px 6px rgba(0, 0, 0, 0.9)';
        label.style.padding = '10px 6px';
        label.style.background = 'linear-gradient(to top, rgba(212, 175, 55, 0.3), transparent)';
        label.style.borderRadius = '4px';

        const glow = document.createElement("div");
        glow.className = "marker-glow";
        glow.style.position = 'absolute';
        glow.style.bottom = '-10px';
        glow.style.left = '50%';
        glow.style.transform = 'translateX(-50%)';
        glow.style.width = '3px';
        glow.style.height = '25px';
        glow.style.background = 'linear-gradient(to top, #ffd700, transparent)';
        glow.style.boxShadow = '0 0 15px #ffd700';

        marker.appendChild(label);
        marker.appendChild(glow);
        marker.addEventListener("click", () => flyToSite(site));
        markersRef.current!.appendChild(marker);

        console.log(`[ChineseStyleDEM] Created marker ${index}:`, site.name.chinese);
      });

      console.log("[ChineseStyleDEM] Created", markersRef.current.children.length, "marker elements");
    }

    init().then(() => {
      console.log("[ChineseStyleDEM] Init complete, calling initMarkers");
      setTimeout(() => {
        initMarkers();
        console.log("[ChineseStyleDEM] Markers container children:", markersRef.current?.children.length);
      }, 100);
    });

    return () => {
      if (animationId) cancelAnimationFrame(animationId);
      if (renderer) renderer.dispose();
      if (containerRef.current && renderer?.domElement) {
        containerRef.current.removeChild(renderer.domElement);
      }
    };
  }, [sites, onSiteSelect]);

  return (
    <div ref={containerRef} className="relative w-full h-full">
      {/* HTML标记层 */}
      <div
        ref={markersRef}
        className="absolute inset-0"
        style={{
          zIndex: 100,
          pointerEvents: 'none',
        }}
      />

      {isLoading && (
        <div className="absolute inset-0 flex items-center justify-center text-white z-20">
          <div className="text-center bg-black/70 backdrop-blur-md p-8 rounded-lg border border-amber-500/30">
            <div className="text-2xl mb-3 text-amber-400 font-serif">བར་དོ།</div>
            <div className="text-lg mb-4 text-amber-300">渲染青绿山水</div>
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

      <style jsx>{`
        .site-marker {
          position: absolute;
          pointer-events: auto;
          cursor: pointer;
          transition: opacity 0.3s;
          border: 2px solid lime; /* 调试用边框 */
          background: rgba(255, 0, 0, 0.3); /* 调试用背景 */
          min-width: 50px;
          min-height: 50px;
        }

        .marker-label {
          writing-mode: vertical-rl;
          font-family: var(--font-serif);
          font-size: 16px;
          font-weight: bold;
          color: #d4af37;
          text-shadow: 0 0 8px rgba(212, 175, 55, 0.8),
                       0 2px 4px rgba(0, 0, 0, 0.8);
          padding: 8px 4px;
          background: linear-gradient(to top, rgba(212, 175, 55, 0.15), transparent);
          border-radius: 4px;
          letter-spacing: 0.1em;
        }

        .marker-glow {
          position: absolute;
          bottom: -10px;
          left: 50%;
          transform: translateX(-50%);
          width: 2px;
          height: 20px;
          background: linear-gradient(to top, #d4af37, transparent);
          box-shadow: 0 0 10px #d4af37;
        }

        .site-marker:hover .marker-label {
          color: #ffd700;
          text-shadow: 0 0 12px rgba(255, 215, 0, 1),
                       0 2px 6px rgba(0, 0, 0, 0.9);
        }
      `}</style>
    </div>
  );
}
