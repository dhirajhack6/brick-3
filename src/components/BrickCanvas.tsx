import React, { useEffect, useRef, useState, useCallback, forwardRef, useImperativeHandle } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { BRICKS_DATA } from '../data/brickData';
import { BrickCanvasHandle, BrickCustomization, BrickData, CameraPreset, GlobalCustomization, LayerColorTheme } from '../types';
import { buildBrickMesh } from '../utils/brickMeshGenerator';
import { createDimensionGuides } from '../utils/dimensionGuides';
import { playSlideInSound, playSlideOutSound } from '../utils/audio';
import { captureCanvasImage, exportSceneToGLB } from '../utils/exportUtils';

interface BrickCanvasProps {
  currentTheme: LayerColorTheme;
  customLayerColors?: Record<number, string>;
  customBrickColors?: Record<string, string>;
  brickCustomizations?: Record<string, BrickCustomization>;
  globalCustomization?: GlobalCustomization;
  extractedBrickIds: Set<string>;
  onToggleBrick: (brickId: string) => void;
  onHoverBrick: (brick: BrickData | null) => void;
  selectedBrickId: string | null;
  explodeProgress: number; // 0 (assembled) to 1 (fully exploded)
  showDimensions: boolean;
  showLetters: boolean;
  autoRotate: boolean;
  cameraPreset: CameraPreset;
  themeMode: 'light' | 'dark';
}

export const BrickCanvas = forwardRef<BrickCanvasHandle, BrickCanvasProps>(
  (
    {
      currentTheme,
      customLayerColors,
      customBrickColors,
      brickCustomizations = {},
      globalCustomization,
      extractedBrickIds,
      onToggleBrick,
      onHoverBrick,
      selectedBrickId,
      explodeProgress,
      showDimensions,
      showLetters,
      autoRotate,
      cameraPreset,
      themeMode,
    },
    ref
  ) => {
    const containerRef = useRef<HTMLDivElement>(null);
    const sceneRef = useRef<THREE.Scene | null>(null);
    const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
    const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
    const controlsRef = useRef<OrbitControls | null>(null);

    // Imperative handle for pure design exports
    useImperativeHandle(
      ref,
      () => ({
        captureImage: async (options) => {
          if (!rendererRef.current || !sceneRef.current || !cameraRef.current) {
            throw new Error('Canvas not ready');
          }
          return captureCanvasImage(
            rendererRef.current,
            sceneRef.current,
            cameraRef.current,
            options
          );
        },
        exportGLB: async (filename = '10-brick-cube-design.glb') => {
          if (!sceneRef.current) {
            throw new Error('Scene not ready');
          }
          return exportSceneToGLB(sceneRef.current, filename);
        },
        resetCamera: () => {
          if (cameraRef.current && controlsRef.current) {
            cameraRef.current.position.set(-16, 18, 22);
            controlsRef.current.target.set(0, 0, 0);
            controlsRef.current.update();
          }
        },
      }),
      []
    );
  
  // Store brick mesh references and animation states
  const brickMeshesRef = useRef<Map<string, THREE.Mesh>>(new Map());
  const brickAnimStatesRef = useRef<
    Map<string, { currentPos: THREE.Vector3; targetPos: THREE.Vector3; currentScale: number; targetScale: number }>
  >(new Map());
  
  const dimensionGuidesRef = useRef<THREE.Group | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  // Helper to determine brick color
  const getBrickColor = useCallback(
    (brick: BrickData): string => {
      if (customBrickColors && customBrickColors[brick.id]) {
        return customBrickColors[brick.id];
      }
      if (customLayerColors && customLayerColors[brick.layer]) {
        return customLayerColors[brick.layer];
      }
      if (currentTheme.specialColors && currentTheme.specialColors[brick.id]) {
        return currentTheme.specialColors[brick.id];
      }
      const layerNum = brick.layer as 1 | 2 | 3 | 4 | 5;
      return currentTheme.layerColors[layerNum] || '#347C8C';
    },
    [currentTheme, customLayerColors, customBrickColors]
  );

  // Initialize Three.js Scene
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    // Scene
    const scene = new THREE.Scene();
    sceneRef.current = scene;
    const bgHex = themeMode === 'dark' ? 0x0f172a : 0xf8fafc;
    scene.background = new THREE.Color(bgHex);
    scene.fog = new THREE.Fog(bgHex, 25, 60);

    // Camera - Isometric angle like in the reference photo
    const camera = new THREE.PerspectiveCamera(
      38,
      container.clientWidth / container.clientHeight,
      0.1,
      100
    );
    // Initial isometric view matching the uploaded photo
    camera.position.set(-16, 18, 22);
    cameraRef.current = camera;

    // Renderer
    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance',
      alpha: false,
    });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    rendererRef.current = renderer;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    // Orbit Controls
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.minDistance = 8;
    controls.maxDistance = 55;
    controls.maxPolarAngle = Math.PI / 2 + 0.05; // Prevent going underneath ground too far
    controls.target.set(0, 0, 0);
    controlsRef.current = controls;

    // Studio Lighting Setup for clean photographic look
    // 1. Ambient light
    const ambientLight = new THREE.AmbientLight(
      themeMode === 'dark' ? 0x475569 : 0xffffff,
      themeMode === 'dark' ? 1.0 : 1.4
    );
    scene.add(ambientLight);

    // 2. Main Key Light (casting soft directional shadows)
    const keyLight = new THREE.DirectionalLight(0xffffff, 2.2);
    keyLight.position.set(18, 28, 14);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.width = 2048;
    keyLight.shadow.mapSize.height = 2048;
    keyLight.shadow.camera.near = 5;
    keyLight.shadow.camera.far = 60;
    keyLight.shadow.camera.left = -14;
    keyLight.shadow.camera.right = 14;
    keyLight.shadow.camera.top = 14;
    keyLight.shadow.camera.bottom = -14;
    keyLight.shadow.bias = -0.0003;
    keyLight.shadow.radius = 3.5;
    scene.add(keyLight);

    // 3. Fill Light (soft bluish)
    const fillLight = new THREE.DirectionalLight(0xb0cce8, 1.1);
    fillLight.position.set(-18, 12, -14);
    scene.add(fillLight);

    // 4. Rim / Top Light
    const rimLight = new THREE.DirectionalLight(0xffffff, 0.9);
    rimLight.position.set(0, 30, -10);
    scene.add(rimLight);

    // Ground Plane with shadow receiver
    const planeGeom = new THREE.PlaneGeometry(120, 120);
    const planeMat = new THREE.ShadowMaterial({
      opacity: themeMode === 'dark' ? 0.35 : 0.14,
    });
    const groundPlane = new THREE.Mesh(planeGeom, planeMat);
    groundPlane.rotation.x = -Math.PI / 2;
    groundPlane.position.y = -5.02; // Exactly beneath bottom of 10x10 cube
    groundPlane.receiveShadow = true;
    scene.add(groundPlane);

    // Grid Floor Helper (subtle)
    const gridHelper = new THREE.GridHelper(
      40,
      40,
      themeMode === 'dark' ? 0x334155 : 0xcbd5e1,
      themeMode === 'dark' ? 0x1e293b : 0xe2e8f0
    );
    gridHelper.position.y = -5.03;
    scene.add(gridHelper);

    // Resize Handler
    const handleResize = () => {
      if (!container || !camera || !renderer) return;
      camera.aspect = container.clientWidth / container.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(container.clientWidth, container.clientHeight);
    };
    window.addEventListener('resize', handleResize);

    // Animation Loop
    let animationFrameId: number;
    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);

      if (controlsRef.current) {
        controlsRef.current.autoRotate = autoRotate;
        controlsRef.current.autoRotateSpeed = 1.4;
        controlsRef.current.update();
      }

      // Smooth Lerp of Brick Positions & Scale
      brickAnimStatesRef.current.forEach((state, brickId) => {
        const mesh = brickMeshesRef.current.get(brickId);
        if (mesh) {
          // Smooth spring-like lerp to target position
          mesh.position.lerp(state.targetPos, 0.12);
          
          // Subtle scale pulse for selected/hovered brick
          state.currentScale += (state.targetScale - state.currentScale) * 0.12;
          mesh.scale.setScalar(state.currentScale);
        }
      });

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', handleResize);
      renderer.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [themeMode, autoRotate]);

  // Rebuild / update brick meshes when theme, colors, or letter visibility changes
  useEffect(() => {
    const scene = sceneRef.current;
    if (!scene) return;

    // Remove existing brick meshes
    brickMeshesRef.current.forEach((mesh) => {
      scene.remove(mesh);
      mesh.geometry.dispose();
      if (Array.isArray(mesh.material)) {
        mesh.material.forEach((m) => m.dispose());
      } else {
        mesh.material.dispose();
      }
    });
    brickMeshesRef.current.clear();
    brickAnimStatesRef.current.clear();

    // Rebuild meshes for each brick
    BRICKS_DATA.forEach((brick) => {
      const custom = brickCustomizations[brick.id];
      if (custom?.hidden) return; // Skip if user hid this brick

      const color = custom?.color || getBrickColor(brick);
      const mesh = buildBrickMesh(brick, color, showLetters, custom, globalCustomization);
      
      const posX = brick.defaultPosition[0] + (custom?.positionOffset?.[0] || 0);
      const posY = brick.defaultPosition[1] + (custom?.positionOffset?.[1] || 0);
      const posZ = brick.defaultPosition[2] + (custom?.positionOffset?.[2] || 0);

      mesh.position.set(posX, posY, posZ);

      scene.add(mesh);
      brickMeshesRef.current.set(brick.id, mesh);

      brickAnimStatesRef.current.set(brick.id, {
        currentPos: new THREE.Vector3(posX, posY, posZ),
        targetPos: new THREE.Vector3(posX, posY, posZ),
        currentScale: 1.0,
        targetScale: 1.0,
      });
    });
  }, [currentTheme, customLayerColors, customBrickColors, brickCustomizations, globalCustomization, showLetters, getBrickColor]);

  // Update target positions based on extracted bricks & explode slider
  useEffect(() => {
    BRICKS_DATA.forEach((brick) => {
      const state = brickAnimStatesRef.current.get(brick.id);
      if (!state) return;

      const custom = brickCustomizations[brick.id];
      const isExtracted = extractedBrickIds.has(brick.id);
      const [dx, dy, dz] = custom?.slideDirection || brick.slideDirection;
      const dist = custom?.slideDistance !== undefined ? custom.slideDistance : brick.slideDistance;

      // Base default position with custom position offsets
      const defX = brick.defaultPosition[0] + (custom?.positionOffset?.[0] || 0);
      const defY = brick.defaultPosition[1] + (custom?.positionOffset?.[1] || 0);
      const defZ = brick.defaultPosition[2] + (custom?.positionOffset?.[2] || 0);

      // Calculate offset: individual extraction + global explode slider
      let slideFactor = 0;
      if (isExtracted) {
        slideFactor += 1.0;
      }
      if (explodeProgress > 0) {
        slideFactor += explodeProgress * 1.2;
      }

      state.targetPos.set(
        defX + dx * dist * slideFactor,
        defY + dy * dist * slideFactor,
        defZ + dz * dist * slideFactor
      );

      // Target scale: slight prominence if selected or hovered
      const isSelected = selectedBrickId === brick.id;
      const isHovered = hoveredId === brick.id;
      state.targetScale = isSelected ? 1.03 : isHovered ? 1.015 : 1.0;
    });
  }, [extractedBrickIds, explodeProgress, selectedBrickId, hoveredId, brickCustomizations]);

  // Dimension Guides visibility
  useEffect(() => {
    const scene = sceneRef.current;
    if (!scene) return;

    if (dimensionGuidesRef.current) {
      scene.remove(dimensionGuidesRef.current);
      dimensionGuidesRef.current = null;
    }

    if (showDimensions) {
      const guides = createDimensionGuides();
      scene.add(guides);
      dimensionGuidesRef.current = guides;
    }
  }, [showDimensions]);

  // Camera preset transitions
  useEffect(() => {
    const camera = cameraRef.current;
    const controls = controlsRef.current;
    if (!camera || !controls) return;

    const targetPos = new THREE.Vector3();
    switch (cameraPreset) {
      case 'reference':
        // Exactly like the reference image
        targetPos.set(-16, 18, 22);
        break;
      case 'isometric':
        targetPos.set(-18, 18, 18);
        break;
      case 'top':
        targetPos.set(0.01, 28, 0);
        break;
      case 'front':
        targetPos.set(0, 0, 28);
        break;
      case 'right':
        targetPos.set(28, 0, 0);
        break;
      case 'left':
        targetPos.set(-28, 0, 0);
        break;
    }

    // Smooth camera transition
    const startPos = camera.position.clone();
    let startTime: number | null = null;
    const duration = 650;

    const animateCam = (time: number) => {
      if (!startTime) startTime = time;
      const elapsed = time - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // Ease out cubic
      const ease = 1 - Math.pow(1 - progress, 3);
      camera.position.lerpVectors(startPos, targetPos, ease);
      controls.target.set(0, 0, 0);
      controls.update();

      if (progress < 1) {
        requestAnimationFrame(animateCam);
      }
    };
    requestAnimationFrame(animateCam);
  }, [cameraPreset]);

  // Raycasting for Mouse Interaction (Click & Hover)
  const raycaster = useRef(new THREE.Raycaster());
  const mouse = useRef(new THREE.Vector2());

  const getIntersectedBrick = (event: React.MouseEvent<HTMLDivElement>): BrickData | null => {
    const container = containerRef.current;
    const camera = cameraRef.current;
    if (!container || !camera) return null;

    const rect = container.getBoundingClientRect();
    mouse.current.x = ((event.clientX - rect.left) / container.clientWidth) * 2 - 1;
    mouse.current.y = -((event.clientY - rect.top) / container.clientHeight) * 2 + 1;

    raycaster.current.setFromCamera(mouse.current, camera);
    const meshes = Array.from(brickMeshesRef.current.values());
    const intersects = raycaster.current.intersectObjects(meshes, false);

    if (intersects.length > 0) {
      const hitMesh = intersects[0].object as THREE.Mesh;
      const brickId = hitMesh.userData.brickId;
      return BRICKS_DATA.find((b) => b.id === brickId) || null;
    }
    return null;
  };

  const handleClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const brick = getIntersectedBrick(e);
    if (brick) {
      const isCurrentlyExtracted = extractedBrickIds.has(brick.id);
      if (isCurrentlyExtracted) {
        playSlideInSound();
      } else {
        playSlideOutSound();
      }
      onToggleBrick(brick.id);
    }
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const brick = getIntersectedBrick(e);
    const newHoveredId = brick ? brick.id : null;
    if (newHoveredId !== hoveredId) {
      setHoveredId(newHoveredId);
      onHoverBrick(brick);
    }
  };

  const handleMouseLeave = () => {
    if (hoveredId !== null) {
      setHoveredId(null);
      onHoverBrick(null);
    }
  };

  return (
    <div
      ref={containerRef}
      id="three-brick-canvas-container"
      onClick={handleClick}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="w-full h-full relative cursor-grab active:cursor-grabbing select-none overflow-hidden"
    />
  );
});

BrickCanvas.displayName = 'BrickCanvas';
