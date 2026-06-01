"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { SacredSite } from "@/lib/types";
import { loadDEM, sampleDEMBilinear, DEMData } from "@/lib/demLoader";

interface TerrainVisualizationProps {
  sites: SacredSite[];
  activeSiteId: string | null;
  onSiteSelect: (site: SacredSite) => void;
}

export default function TerrainVisualization({
  sites,
  activeSiteId,
  onSiteSelect,
}: TerrainVisualizationProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const terrainRef = useRef<THREE.Mesh | null>(null);
  const beamGroupRef = useRef<THREE.Group | null>(null);
  const [transitionProgress, setTransitionProgress] = useState(0);
  const targetProgressRef = useRef(0);
  const animationFrameRef = useRef<number | undefined>(undefined);
  const raycasterRef = useRef<THREE.Raycaster>(new THREE.Raycaster());
  const mouseRef = useRef<THREE.Vector2>(new THREE.Vector2());
  const onSiteSelectRef = useRef(onSiteSelect);

  // 保持 onSiteSelect 引用最新
  useEffect(() => {
    onSiteSelectRef.current = onSiteSelect;
  }, [onSiteSelect]);

  useEffect(() => {
    if (!containerRef.current) return;

    console.log('[TerrainVisualization] Initializing 3D scene...');
    console.log('[TerrainVisualization] Sites count:', sites.length);

    let isMounted = true;

    // 异步加载DEM数据
    const initScene = async () => {
      // 场景设置 - 中国山水画风格的背景
      const scene = new THREE.Scene();
      scene.background = new THREE.Color(0xf5e6d3); // 米黄色背景，类似古画纸张
      scene.fog = new THREE.Fog(0xe8d4b8, 50, 200); // 淡雅的雾气
      sceneRef.current = scene;
      console.log('[TerrainVisualization] Scene created');

      // 相机设置 - 更近的距离，更大的视野
      const camera = new THREE.PerspectiveCamera(
        50,
        window.innerWidth / window.innerHeight,
        0.1,
        500
      );
      camera.position.set(0, 80, 100);
      camera.lookAt(0, 0, 0);
      cameraRef.current = camera;

      // 渲染器设置 - 启用阴影
      const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
      renderer.setSize(window.innerWidth, window.innerHeight);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      if (containerRef.current) {
        containerRef.current.appendChild(renderer.domElement);
      }
      rendererRef.current = renderer;
      console.log('[TerrainVisualization] Renderer created');

      // 光照设置 - 模拟自然光
      const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
      scene.add(ambientLight);

      // 主光源 - 模拟太阳光
      const sunLight = new THREE.DirectionalLight(0xfff5e6, 1.2);
      sunLight.position.set(50, 80, 30);
      sunLight.castShadow = true;
      sunLight.shadow.mapSize.width = 2048;
      sunLight.shadow.mapSize.height = 2048;
      sunLight.shadow.camera.left = -100;
      sunLight.shadow.camera.right = 100;
      sunLight.shadow.camera.top = 100;
      sunLight.shadow.camera.bottom = -100;
      scene.add(sunLight);

      // 天空散射光 - 蓝色调
      const skyLight = new THREE.DirectionalLight(0xa8c8e0, 0.4);
      skyLight.position.set(-30, 50, -30);
      scene.add(skyLight);

      // 半球光 - 模拟天空和地面的反射
      const hemiLight = new THREE.HemisphereLight(0xb8d4f0, 0x8b7355, 0.5);
      scene.add(hemiLight);

      // 添加OrbitControls - 支持交互
      const controls = new OrbitControls(camera, renderer.domElement);
      controls.enableDamping = true;
      controls.dampingFactor = 0.05;
      controls.minDistance = 30;
      controls.maxDistance = 300;
      controls.maxPolarAngle = Math.PI / 2.2; // 限制不能看到地形底部
      controls.target.set(0, 0, 0);
      controlsRef.current = controls;
      console.log('[TerrainVisualization] OrbitControls added');

      // 加载真实DEM数据
      console.log('[TerrainVisualization] Loading DEM data...');
      let demData: DEMData;
      try {
        demData = await loadDEM('/YJdem.tif');
        console.log('[TerrainVisualization] DEM loaded successfully:', demData);
      } catch (error) {
        console.error('[TerrainVisualization] Failed to load DEM:', error);
        return;
      }

      if (!isMounted) return;

      // 创建地形几何体 - 使用更高的分辨率以展示DEM细节
      const gridSize = 200; // 增加网格密度以获得更多细节
      const terrainGeometry = new THREE.PlaneGeometry(120, 120, gridSize, gridSize);
      const posAttr = terrainGeometry.attributes.position;
      const targetHeights: number[] = [];

      console.log('[TerrainVisualization] Creating terrain from DEM with', posAttr.count, 'vertices');

      // 从DEM数据生成地形
      const { minElevation, maxElevation } = demData;
      const elevationRange = maxElevation - minElevation;
      const heightScale = 35.0; // 大幅增加高度缩放因子，使地形更加壮观

      for (let i = 0; i < posAttr.count; i++) {
        const x = posAttr.getX(i);
        const y = posAttr.getY(i);

        // 将3D坐标转换为归一化的UV坐标 (0-1)
        const u = (x + 60) / 120; // x范围是-60到60
        const v = (y + 60) / 120; // y范围是-60到60

        // 从DEM采样高程
        let elevation = sampleDEMBilinear(demData, u, v);

        // 处理无效值
        if (elevation < -9999 || elevation > 10000) {
          elevation = minElevation;
        }

        // 归一化高程并缩放
        const normalizedHeight = (elevation - minElevation) / elevationRange;
        let height = normalizedHeight * heightScale;

        // 边缘平滑过渡
        const dist = Math.sqrt(x * x + y * y);
        const edgeFalloff = Math.max(0, 1.0 - (dist / 65) ** 1.5);
        height *= edgeFalloff;

        targetHeights.push(height);
        posAttr.setZ(i, height * 0.9); // 初始显示90%高度
      }

      terrainGeometry.computeVertexNormals();
      console.log('[TerrainVisualization] Real DEM terrain created');

      // 为地形添加顶点颜色 - 中国山水画风格配色
      const colors = new Float32Array(posAttr.count * 3);
      const maxHeight = Math.max(...targetHeights);

      for (let i = 0; i < posAttr.count; i++) {
        const height = targetHeights[i];
        const normalizedHeight = height / maxHeight;
        let color = new THREE.Color();

        if (normalizedHeight < 0.15) {
          // 河谷/水域 - 深蓝绿色
          color.setHex(0x2d5a6b);
        } else if (normalizedHeight < 0.3) {
          // 低地 - 蓝绿过渡
          const t = (normalizedHeight - 0.15) / 0.15;
          color.lerpColors(
            new THREE.Color(0x3d6a7b),
            new THREE.Color(0x4d7a6b),
            t
          );
        } else if (normalizedHeight < 0.5) {
          // 丘陵 - 绿色到土黄色
          const t = (normalizedHeight - 0.3) / 0.2;
          color.lerpColors(
            new THREE.Color(0x5d8a5b),
            new THREE.Color(0x8b9a6b),
            t
          );
        } else if (normalizedHeight < 0.65) {
          // 山地 - 土黄色到褐色
          const t = (normalizedHeight - 0.5) / 0.15;
          color.lerpColors(
            new THREE.Color(0xa0a87b),
            new THREE.Color(0xb8b88b),
            t
          );
        } else if (normalizedHeight < 0.8) {
          // 高山 - 褐色到灰褐色
          const t = (normalizedHeight - 0.65) / 0.15;
          color.lerpColors(
            new THREE.Color(0xc8c89b),
            new THREE.Color(0xd8d8ab),
            t
          );
        } else {
          // 雪峰 - 灰白色到纯白
          const t = (normalizedHeight - 0.8) / 0.2;
          color.lerpColors(
            new THREE.Color(0xe8e8bb),
            new THREE.Color(0xf8f8f8),
            t
          );
        }

        colors[i * 3] = color.r;
        colors[i * 3 + 1] = color.g;
        colors[i * 3 + 2] = color.b;
      }
      terrainGeometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
      console.log('[TerrainVisualization] Vertex colors set from DEM data');

      // 地形材质 - 使用MeshStandardMaterial获得更好的光照效果
      const terrainMaterial = new THREE.MeshStandardMaterial({
        vertexColors: true,
        side: THREE.DoubleSide,
        roughness: 0.9,
        metalness: 0.1,
        flatShading: false,
      });
      console.log('[TerrainVisualization] Material created with vertexColors');

      const terrain = new THREE.Mesh(terrainGeometry, terrainMaterial);
      terrain.rotation.x = -Math.PI / 2;
      terrain.castShadow = true;
      terrain.receiveShadow = true;
      scene.add(terrain);
      terrainRef.current = terrain;
      console.log('[TerrainVisualization] Real DEM terrain added to scene');

      // 创建光柱组
      const beamGroup = new THREE.Group();
      scene.add(beamGroup);
      beamGroupRef.current = beamGroup;

      // 为每个圣地创建光柱
      sites.forEach((site, index) => {
        const angle = (index / sites.length) * Math.PI * 2;
        const radius = 30; // 适应更大的地形
        const x = Math.cos(angle) * radius;
        const z = Math.sin(angle) * radius;

        // 计算该位置的地形高度
        const u = (x + 60) / 120;
        const v = (z + 60) / 120;
        let terrainHeight = sampleDEMBilinear(demData, u, v);
        terrainHeight = ((terrainHeight - minElevation) / elevationRange) * heightScale;

        // 主光柱
        const beamGeometry = new THREE.CylinderGeometry(0.15, 0.25, 15, 16);
        const beamMaterial = new THREE.ShaderMaterial({
          uniforms: {
            time: { value: 0 },
            opacity: { value: 0 },
          },
          vertexShader: `
            varying vec2 vUv;
            varying vec3 vPosition;
            void main() {
              vUv = uv;
              vPosition = position;
              gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
            }
          `,
          fragmentShader: `
            uniform float time;
            uniform float opacity;
            varying vec2 vUv;
            varying vec3 vPosition;

            void main() {
              float alpha = (1.0 - vUv.y) * opacity;
              float pulse = 0.7 + 0.3 * sin(time * 2.0 + vUv.y * 8.0);
              alpha *= pulse;
              float radial = 1.0 - length(vPosition.xz) * 3.0;
              radial = clamp(radial, 0.0, 1.0);
              alpha *= (0.5 + 0.5 * radial);
              vec3 color = vec3(1.0, 0.75, 0.2);
              gl_FragColor = vec4(color, alpha * 0.9);
            }
          `,
          transparent: true,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        });

        const beam = new THREE.Mesh(beamGeometry, beamMaterial);
        beam.position.set(x, terrainHeight + 7.5, z);
        beam.userData = { site, material: beamMaterial };
        beamGroup.add(beam);

        // 光晕球体
        const glowGeometry = new THREE.SphereGeometry(0.4, 16, 16);
        const glowMaterial = new THREE.ShaderMaterial({
          uniforms: {
            time: { value: 0 },
            opacity: { value: 0 },
          },
          vertexShader: `
            varying vec3 vNormal;
            void main() {
              vNormal = normalize(normalMatrix * normal);
              gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
            }
          `,
          fragmentShader: `
            uniform float time;
            uniform float opacity;
            varying vec3 vNormal;
            void main() {
              float intensity = pow(0.7 - dot(vNormal, vec3(0.0, 0.0, 1.0)), 2.0);
              float pulse = 0.8 + 0.2 * sin(time * 3.0);
              vec3 color = vec3(1.0, 0.8, 0.3);
              gl_FragColor = vec4(color, intensity * opacity * pulse);
            }
          `,
          transparent: true,
          blending: THREE.AdditiveBlending,
          side: THREE.BackSide,
        });

        const glow = new THREE.Mesh(glowGeometry, glowMaterial);
        glow.position.set(x, terrainHeight + 0.5, z);
        glow.userData = { glowMaterial: glowMaterial, site };
        beamGroup.add(glow);

        // 粒子系统
        const particlesGeometry = new THREE.BufferGeometry();
        const particleCount = 30;
        const positions = new Float32Array(particleCount * 3);
        for (let i = 0; i < particleCount; i++) {
          positions[i * 3] = (Math.random() - 0.5) * 0.5;
          positions[i * 3 + 1] = Math.random() * 15;
          positions[i * 3 + 2] = (Math.random() - 0.5) * 0.5;
        }
        particlesGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        const particlesMaterial = new THREE.PointsMaterial({
          color: 0xffcc66,
          size: 0.15,
          transparent: true,
          opacity: 0,
          blending: THREE.AdditiveBlending,
        });
        const particles = new THREE.Points(particlesGeometry, particlesMaterial);
        particles.position.set(x, terrainHeight, z);
        particles.userData = { particlesMaterial, site };
        beamGroup.add(particles);
      });

      // 动画循环
      const macroCam = { x: 0, y: 120, z: 120, lookX: 0, lookY: 0, lookZ: 0 };
      const focusCam = { x: 0, y: 40, z: 60, lookX: 0, lookY: 10, lookZ: 0 };
      let startTime = Date.now();

      const animate = () => {
        if (!isMounted) return;

        const time = (Date.now() - startTime) / 1000;
        const delta = 1 / 60;

        // 更新OrbitControls
        if (controlsRef.current) {
          controlsRef.current.update();
        }

        // 更新 Shader 时间
        if (terrainRef.current && terrainRef.current.material instanceof THREE.ShaderMaterial) {
          terrainRef.current.material.uniforms.time.value = time;
        }

        // 平滑过渡
        const currentProgress = transitionProgress + (targetProgressRef.current - transitionProgress) * delta * 1.5;
        setTransitionProgress(currentProgress);

        // 地形生长动画
        if (terrainRef.current) {
          const posAttr = terrainRef.current.geometry.attributes.position;
          const currentExaggeration = THREE.MathUtils.lerp(0.9, 1.0, Math.min(currentProgress, 0.5) * 2);

          for (let i = 0; i < posAttr.count; i++) {
            posAttr.setZ(i, targetHeights[i] * currentExaggeration);
          }
          posAttr.needsUpdate = true;
          terrainRef.current.geometry.computeVertexNormals();
        }

        // 更新光柱和粒子
        if (beamGroupRef.current) {
          beamGroupRef.current.children.forEach((child) => {
            if (child.userData.material) {
              child.userData.material.uniforms.time.value = time;
              child.userData.material.uniforms.opacity.value = Math.min(currentProgress * 2, 1.0);
            }
            if (child.userData.glowMaterial) {
              child.userData.glowMaterial.uniforms.time.value = time;
              child.userData.glowMaterial.uniforms.opacity.value = Math.min(currentProgress * 2, 1.0);
            }
            if (child.userData.particlesMaterial && child instanceof THREE.Points) {
              child.userData.particlesMaterial.opacity = Math.min(currentProgress * 2, 1.0) * 0.8;
              const positions = child.geometry.attributes.position.array as Float32Array;
              for (let i = 0; i < positions.length; i += 3) {
                positions[i + 1] += delta * 0.5;
                if (positions[i + 1] > 15) {
                  positions[i + 1] = 0;
                }
              }
              child.geometry.attributes.position.needsUpdate = true;
            }
          });
        }

        renderer.render(scene, camera);
        animationFrameRef.current = requestAnimationFrame(animate);
      };

      console.log('[TerrainVisualization] Starting animation loop');
      animate();

      // 窗口缩放处理
      const handleResize = () => {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
      };
      window.addEventListener("resize", handleResize);

      // 鼠标点击处理
      const handleClick = (event: MouseEvent) => {
        if (!cameraRef.current || !beamGroupRef.current) return;

        mouseRef.current.x = (event.clientX / window.innerWidth) * 2 - 1;
        mouseRef.current.y = -(event.clientY / window.innerHeight) * 2 + 1;

        raycasterRef.current.setFromCamera(mouseRef.current, cameraRef.current);
        const intersects = raycasterRef.current.intersectObjects(
          beamGroupRef.current.children,
          true
        );

        if (intersects.length > 0) {
          const clickedObject = intersects[0].object;
          if (clickedObject.userData.site) {
            onSiteSelectRef.current(clickedObject.userData.site);
          }
        }
      };

      // 鼠标悬停处理
      const handleMouseMove = (event: MouseEvent) => {
        if (!cameraRef.current || !beamGroupRef.current) return;

        mouseRef.current.x = (event.clientX / window.innerWidth) * 2 - 1;
        mouseRef.current.y = -(event.clientY / window.innerHeight) * 2 + 1;

        raycasterRef.current.setFromCamera(mouseRef.current, cameraRef.current);
        const intersects = raycasterRef.current.intersectObjects(
          beamGroupRef.current.children,
          true
        );

        if (intersects.length > 0 && intersects[0].object.userData.site) {
          document.body.style.cursor = "pointer";
        } else {
          document.body.style.cursor = "default";
        }
      };

      window.addEventListener("click", handleClick);
      window.addEventListener("mousemove", handleMouseMove);

      // 清理
      return () => {
        isMounted = false;
        window.removeEventListener("resize", handleResize);
        window.removeEventListener("click", handleClick);
        window.removeEventListener("mousemove", handleMouseMove);
        document.body.style.cursor = "default";
        if (animationFrameRef.current) {
          cancelAnimationFrame(animationFrameRef.current);
        }
        if (controlsRef.current) {
          controlsRef.current.dispose();
        }
        if (containerRef.current && renderer.domElement && containerRef.current.contains(renderer.domElement)) {
          containerRef.current.removeChild(renderer.domElement);
        }
        renderer.dispose();
        terrainGeometry.dispose();
        terrainMaterial.dispose();
      };
    };

    initScene();
  }, [sites]);

  // 监听选中状态变化
  useEffect(() => {
    targetProgressRef.current = activeSiteId ? 1 : 0;
  }, [activeSiteId]);

  return (
    <div ref={containerRef} className="absolute inset-0" style={{ zIndex: 1 }} />
  );
}
