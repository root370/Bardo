"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { SacredSite } from "@/lib/types";

interface TerrainViewProps {
  sites: SacredSite[];
  activeSiteId: string | null;
  onSiteSelect: (site: SacredSite) => void;
}

export default function TerrainView({ sites, activeSiteId, onSiteSelect }: TerrainViewProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const terrainRef = useRef<THREE.Mesh | null>(null);
  const beamRef = useRef<THREE.Mesh | null>(null);
  const targetHeightsRef = useRef<Float32Array | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const clockRef = useRef<THREE.Clock>(new THREE.Clock());

  const [transitionProgress, setTransitionProgress] = useState(0);
  const targetProgressRef = useRef(0);

  // 噪声函数生成地形
  const noise = (x: number, y: number): number => {
    const nx = x * 0.05;
    const ny = y * 0.05;
    let e = 1 * Math.sin(nx) * Math.cos(ny)
          + 0.5 * Math.sin(nx * 2 + 1) * Math.cos(ny * 2 - 2)
          + 0.25 * Math.sin(nx * 4) * Math.cos(ny * 4)
          + 0.125 * Math.sin(nx * 8) * Math.cos(ny * 8);

    // 神山区域隆起
    const distToCenter = Math.sqrt(x * x + y * y);
    const radius = 25;
    if (distToCenter < radius) {
      const influence = Math.exp(-(distToCenter * distToCenter) / (radius * 5));
      e += influence * 8.0;

      if (distToCenter < 10) {
        e += Math.sin(x * 1.5) * Math.cos(y * 1.5) * 0.5;
      }
    }
    return e;
  };

  // 初始化 Three.js 场景
  useEffect(() => {
    if (!containerRef.current) return;
    if (sceneRef.current) return;

    // 场景
    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x020305, 0.025);
    sceneRef.current = scene;

    // 相机
    const camera = new THREE.PerspectiveCamera(
      40,
      window.innerWidth / window.innerHeight,
      0.1,
      1000
    );
    camera.position.set(0, 60, 60);
    camera.lookAt(0, 0, 0);
    cameraRef.current = camera;

    // 渲染器
    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "high-performance"
    });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    containerRef.current.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    // 地形
    const segments = 200;
    const geometry = new THREE.PlaneGeometry(150, 150, segments, segments);
    const pos = geometry.attributes.position;

    const targetHeights = new Float32Array(pos.count);
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const h = noise(x, y);
      targetHeights[i] = h;
      pos.setZ(i, h * 0.05);
    }
    geometry.computeVertexNormals();
    targetHeightsRef.current = targetHeights;

    // 地形材质 - 青绿线框沙盘风格
    const terrainMaterial = new THREE.ShaderMaterial({
      uniforms: {
        baseColor: { value: new THREE.Color(0x050a0f) },
        peakColor: { value: new THREE.Color(0x1a252a) },
        lineColor: { value: new THREE.Color(0xd4af37) },
        time: { value: 0 }
      },
      vertexShader: `
        varying float vHeight;
        varying vec3 vNormal;
        varying vec2 vUv;
        void main() {
          vHeight = position.z;
          vNormal = normal;
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform vec3 baseColor;
        uniform vec3 peakColor;
        uniform vec3 lineColor;
        uniform float time;

        varying float vHeight;
        varying vec3 vNormal;
        varying vec2 vUv;

        void main() {
          float hMix = smoothstep(-1.0, 8.0, vHeight);
          vec3 color = mix(baseColor, peakColor, hMix);

          vec3 lightDir = normalize(vec3(0.5, 1.0, 0.8));
          float diff = max(dot(vNormal, lightDir), 0.0);
          color += vec3(0.1) * diff;

          vec2 grid = abs(fract(vUv * 150.0 - 0.5) - 0.5) / fwidth(vUv * 150.0);
          float line = min(grid.x, grid.y);
          float lineWeight = 1.0 - min(line, 1.0);

          float slope = 1.0 - vNormal.z;
          float lineIntensity = smoothstep(0.0, 0.8, hMix) + slope * 2.0;

          color = mix(color, lineColor, lineWeight * lineIntensity * 0.4);

          gl_FragColor = vec4(color, 1.0);

          float depth = gl_FragCoord.z / gl_FragCoord.w;
          float fogFactor = smoothstep(20.0, 80.0, depth);
          gl_FragColor = mix(gl_FragColor, vec4(0.01, 0.015, 0.02, 1.0), fogFactor);
        }
      `,
      wireframe: false,
      side: THREE.DoubleSide
    });

    const terrain = new THREE.Mesh(geometry, terrainMaterial);
    terrain.rotation.x = -Math.PI / 2;
    scene.add(terrain);
    terrainRef.current = terrain;

    // 丁达尔光柱
    const beamGeometry = new THREE.CylinderGeometry(0.1, 4, 60, 32, 1, true);
    beamGeometry.translate(0, 30, 0);

    const beamMaterial = new THREE.ShaderMaterial({
      uniforms: {
        beamColor: { value: new THREE.Color(0xffd700) },
        opacityMultiplier: { value: 0.0 }
      },
      vertexShader: `
        varying vec3 vPosition;
        void main() {
          vPosition = position;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform vec3 beamColor;
        uniform float opacityMultiplier;
        varying vec3 vPosition;
        void main() {
          float gradient = 1.0 - smoothstep(0.0, 60.0, vPosition.y);
          float distFromCenter = length(vPosition.xz);
          float maxRadius = 0.1 + (vPosition.y / 60.0) * 3.9;
          float radialGlow = 1.0 - smoothstep(0.0, maxRadius, distFromCenter);

          float finalAlpha = gradient * radialGlow * opacityMultiplier;
          gl_FragColor = vec4(beamColor, finalAlpha);
        }
      `,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide
    });

    const beam = new THREE.Mesh(beamGeometry, beamMaterial);
    beam.position.set(0, 0, 0);
    scene.add(beam);
    beamRef.current = beam;

    // 动画循环
    const animate = () => {
      animationFrameRef.current = requestAnimationFrame(animate);

      const delta = clockRef.current.getDelta();
      const time = clockRef.current.getElapsedTime();

      // 更新 Shader 时间
      if (terrainRef.current) {
        (terrainRef.current.material as THREE.ShaderMaterial).uniforms.time.value = time;
      }

      // 平滑插值
      const currentProgress = transitionProgress + (targetProgressRef.current - transitionProgress) * delta * 1.5;
      setTransitionProgress(currentProgress);

      // 相机运镜
      const macroCam = { x: 0, y: 60, z: 60, lookX: 0, lookY: 0, lookZ: 0 };
      const focusCam = { x: 15, y: 5, z: 25, lookX: 0, lookY: 8, lookZ: 0 };

      const currentCam = {
        x: THREE.MathUtils.lerp(macroCam.x, focusCam.x, currentProgress),
        y: THREE.MathUtils.lerp(macroCam.y, focusCam.y, currentProgress),
        z: THREE.MathUtils.lerp(macroCam.z, focusCam.z, currentProgress),
        lookX: THREE.MathUtils.lerp(macroCam.lookX, focusCam.lookX, currentProgress),
        lookY: THREE.MathUtils.lerp(macroCam.lookY, focusCam.lookY, currentProgress),
        lookZ: THREE.MathUtils.lerp(macroCam.lookZ, focusCam.lookZ, currentProgress)
      };

      camera.position.set(currentCam.x, currentCam.y, currentCam.z);

      if (currentProgress > 0.9) {
        const orbitSpeed = time * 0.1;
        camera.position.x = focusCam.x * Math.cos(orbitSpeed) - focusCam.z * Math.sin(orbitSpeed);
        camera.position.z = focusCam.x * Math.sin(orbitSpeed) + focusCam.z * Math.cos(orbitSpeed);
      }

      camera.lookAt(currentCam.lookX, currentCam.lookY, currentCam.lookZ);

      // 地形生长动画
      if (terrainRef.current && targetHeightsRef.current) {
        const posAttr = terrainRef.current.geometry.attributes.position;
        const currentExaggeration = THREE.MathUtils.lerp(0.05, 1.0, currentProgress);

        for (let i = 0; i < posAttr.count; i++) {
          posAttr.setZ(i, targetHeightsRef.current[i] * currentExaggeration);
        }
        posAttr.needsUpdate = true;
        terrainRef.current.geometry.computeVertexNormals();
      }

      // 光柱动画
      if (beamRef.current) {
        (beamRef.current.material as THREE.ShaderMaterial).uniforms.opacityMultiplier.value = currentProgress * 0.8;
      }

      renderer.render(scene, camera);
    };

    animate();

    // 窗口缩放
    const handleResize = () => {
      if (!camera || !renderer) return;
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
      if (rendererRef.current && containerRef.current) {
        containerRef.current.removeChild(rendererRef.current.domElement);
        rendererRef.current.dispose();
      }
    };
  }, []);

  // 响应 activeSiteId 变化
  useEffect(() => {
    targetProgressRef.current = activeSiteId ? 1 : 0;
  }, [activeSiteId]);

  return (
    <div style={{ position: "absolute", inset: 0 }}>
      <div ref={containerRef} style={{ width: "100%", height: "100%" }} />

      {/* 暗角遮罩 */}
      <div
        className="vignette"
        style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: 500 }}
      />

      {/* 扫描线 */}
      <div
        className="scanlines"
        style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: 500 }}
      />

      {/* 竖排文字 */}
      {activeSiteId && (
        <div
          style={{
            position: "absolute",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            color: "#fff",
            fontSize: "26px",
            lineHeight: "1.3",
            textAlign: "center",
            textShadow: "0 0 15px rgba(212, 175, 55, 0.9), 0 0 30px rgba(212, 175, 55, 0.4)",
            pointerEvents: "none",
            opacity: transitionProgress,
            transition: "opacity 1.5s cubic-bezier(0.4, 0, 0.2, 1)",
            zIndex: 15,
            fontWeight: 200,
            fontFamily: "var(--font-serif)"
          }}
        >
          {sites.find(s => s.id === activeSiteId)?.name.chinese.split("").map((char, i) => (
            <div key={i} style={{ marginBottom: "5px" }}>{char}</div>
          ))}
        </div>
      )}
    </div>
  );
}
