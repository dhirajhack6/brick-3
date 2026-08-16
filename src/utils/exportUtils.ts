import * as THREE from 'three';
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js';
import { BrickCustomization, CameraPreset, GlobalCustomization, LayerColorTheme } from '../types';

export interface SharedDesignPayload {
  themeId?: string;
  customLayerColors?: Record<number, string>;
  customBrickColors?: Record<string, string>;
  brickCustomizations?: Record<string, BrickCustomization>;
  globalCustomization?: GlobalCustomization;
  showDimensions?: boolean;
  showLetters?: boolean;
  cameraPreset?: CameraPreset;
  explodeProgress?: number;
  extractedBrickIds?: string[];
  autoRotate?: boolean;
}

// Compact internal representation for URL compression
interface CompactDesignPayload {
  t?: string; // themeId
  lc?: Record<string, string>; // layerColors
  bc?: Record<string, string>; // brickColors
  cz?: Record<string, any>; // brick customizations
  gc?: Partial<GlobalCustomization>; // global
  sd?: boolean; // show dimensions
  sl?: boolean; // show letters
  cp?: CameraPreset; // camera preset
  ep?: number; // explode progress
  ex?: string[]; // extracted brick IDs
  ar?: boolean; // auto rotate
}

function toBase64Safe(str: string): string {
  try {
    return btoa(
      encodeURIComponent(str).replace(/%([0-9A-F]{2})/g, (_, p1) =>
        String.fromCharCode(parseInt(p1, 16))
      )
    )
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/=+$/, '');
  } catch (e) {
    return '';
  }
}

function fromBase64Safe(base64: string): string {
  try {
    let str = base64.replace(/-/g, '+').replace(/_/g, '/');
    while (str.length % 4) {
      str += '=';
    }
    return decodeURIComponent(
      Array.prototype.map
        .call(atob(str), (c: string) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );
  } catch (e) {
    return '';
  }
}

/**
 * Generate shareable URL with ALL manual customizations and additions embedded and view-only locked
 */
export function generateShareableDesignUrl(
  payload: SharedDesignPayload,
  isStudentTeachingView = true
): string {
  const compact: CompactDesignPayload = {};

  if (payload.themeId && payload.themeId !== 'spectrum') {
    compact.t = payload.themeId;
  }
  if (payload.customLayerColors && Object.keys(payload.customLayerColors).length > 0) {
    compact.lc = payload.customLayerColors;
  }
  if (payload.customBrickColors && Object.keys(payload.customBrickColors).length > 0) {
    compact.bc = payload.customBrickColors;
  }
  if (payload.brickCustomizations && Object.keys(payload.brickCustomizations).length > 0) {
    // Pack all custom brick properties (letter, face, position offset, size override, visibility, color, etc.)
    const filteredCz: Record<string, any> = {};
    for (const [id, cz] of Object.entries(payload.brickCustomizations)) {
      if (!cz) continue;
      const cleanBrick: Record<string, any> = {};
      
      // Letter and Typography customizations
      if (cz.letter !== undefined) cleanBrick.l = cz.letter;
      if (cz.letterFace) cleanBrick.lf = cz.letterFace;
      if (cz.letterRotation !== undefined && cz.letterRotation !== 0) cleanBrick.lr = Math.round(cz.letterRotation);
      if (cz.letterScale !== undefined && cz.letterScale !== 1.0) cleanBrick.ls = cz.letterScale;
      if (cz.letterColor && cz.letterColor !== '#000000') cleanBrick.lc = cz.letterColor;
      if (cz.letterOffset && (cz.letterOffset[0] !== 0.5 || cz.letterOffset[1] !== 0.5)) {
        cleanBrick.lo = [
          Math.round(cz.letterOffset[0] * 100) / 100,
          Math.round(cz.letterOffset[1] * 100) / 100,
        ];
      }
      
      // Color & Visuals
      if (cz.color) cleanBrick.c = cz.color;
      if (cz.hidden) cleanBrick.h = true;
      if (cz.wireframe) cleanBrick.wf = true;
      if (cz.opacity !== undefined && cz.opacity < 1.0) cleanBrick.op = cz.opacity;
      
      // Position and Geometry overrides
      if (cz.positionOffset && (cz.positionOffset[0] !== 0 || cz.positionOffset[1] !== 0 || cz.positionOffset[2] !== 0)) {
        cleanBrick.p = [
          Math.round(cz.positionOffset[0] * 100) / 100,
          Math.round(cz.positionOffset[1] * 100) / 100,
          Math.round(cz.positionOffset[2] * 100) / 100,
        ];
      }
      if (cz.sizeOverride) {
        cleanBrick.so = [
          Math.round(cz.sizeOverride[0] * 100) / 100,
          Math.round(cz.sizeOverride[1] * 100) / 100,
          Math.round(cz.sizeOverride[2] * 100) / 100,
        ];
      }
      if (cz.slideDistance !== undefined) cleanBrick.sdi = cz.slideDistance;
      if (cz.slideDirection) cleanBrick.sdir = cz.slideDirection;

      if (Object.keys(cleanBrick).length > 0) {
        filteredCz[id] = cleanBrick;
      }
    }
    if (Object.keys(filteredCz).length > 0) {
      compact.cz = filteredCz;
    }
  }

  if (payload.globalCustomization) {
    const gc: Partial<GlobalCustomization> = {};
    if (payload.globalCustomization.edgeOutline === false) gc.edgeOutline = false;
    if (payload.globalCustomization.edgeOutlineOpacity !== 0.2)
      gc.edgeOutlineOpacity = payload.globalCustomization.edgeOutlineOpacity;
    if (payload.globalCustomization.textColor && payload.globalCustomization.textColor !== '#000000')
      gc.textColor = payload.globalCustomization.textColor;
    if (payload.globalCustomization.roughness !== 0.42)
      gc.roughness = payload.globalCustomization.roughness;
    if (payload.globalCustomization.metalness !== 0.05)
      gc.metalness = payload.globalCustomization.metalness;
    if (Object.keys(gc).length > 0) {
      compact.gc = gc;
    }
  }

  if (payload.showDimensions === false) compact.sd = false;
  if (payload.showLetters === false) compact.sl = false;
  if (payload.cameraPreset && payload.cameraPreset !== 'reference') compact.cp = payload.cameraPreset;
  if (payload.explodeProgress && payload.explodeProgress > 0)
    compact.ep = Math.round(payload.explodeProgress * 100) / 100;
  if (payload.extractedBrickIds && payload.extractedBrickIds.length > 0) {
    compact.ex = payload.extractedBrickIds;
  }
  if (payload.autoRotate) compact.ar = true;

  const jsonStr = JSON.stringify(compact);
  const encodedData = toBase64Safe(jsonStr);

  const currentUrl = typeof window !== 'undefined' ? window.location.href.split('?')[0].split('#')[0] : '';
  const url = new URL(currentUrl || 'https://ais-pre-7egyh6rr2xvmi2nl2jjy6g-321692254018.asia-southeast1.run.app');

  if (isStudentTeachingView) {
    url.searchParams.set('mode', 'teaching');
    url.searchParams.set('view', 'student');
  }

  if (encodedData && encodedData.length > 0 && jsonStr !== '{}') {
    url.searchParams.set('d', encodedData);
  }

  return url.toString();
}

/**
 * Parse shared URL parameters and reconstruct design state & teaching mode
 */
export function parseSharedDesignFromUrl(): {
  isTeachingMode: boolean;
  isStudentReadOnly: boolean;
  payload: SharedDesignPayload | null;
} {
  if (typeof window === 'undefined') {
    return { isTeachingMode: false, isStudentReadOnly: false, payload: null };
  }

  const params = new URLSearchParams(window.location.search);
  const mode = params.get('mode');
  const view = params.get('view');
  const encodedData = params.get('d');

  const isTeachingMode = mode === 'teaching' || mode === 'clean' || view === 'student';
  const isStudentReadOnly = view === 'student' || mode === 'teaching';

  if (!encodedData) {
    return { isTeachingMode, isStudentReadOnly, payload: null };
  }

  try {
    const jsonStr = fromBase64Safe(encodedData);
    if (!jsonStr) {
      return { isTeachingMode, isStudentReadOnly, payload: null };
    }

    const compact: CompactDesignPayload = JSON.parse(jsonStr);
    const restoredBrickCustomizations: Record<string, BrickCustomization> = {};

    if (compact.cz) {
      for (const [id, cz] of Object.entries(compact.cz)) {
        restoredBrickCustomizations[id] = {
          letter: cz.l !== undefined ? cz.l : undefined,
          letterFace: cz.lf,
          letterRotation: cz.lr,
          letterScale: cz.ls,
          letterColor: cz.lc,
          letterOffset: cz.lo,
          color: cz.c,
          positionOffset: cz.p,
          sizeOverride: cz.so,
          slideDistance: cz.sdi,
          slideDirection: cz.sdir,
          hidden: cz.h,
          opacity: cz.op,
          wireframe: cz.wf,
        };
      }
    }

    const payload: SharedDesignPayload = {
      themeId: compact.t,
      customLayerColors: compact.lc as any,
      customBrickColors: compact.bc,
      brickCustomizations: restoredBrickCustomizations,
      globalCustomization: compact.gc
        ? ({
            roughness: compact.gc.roughness ?? 0.42,
            metalness: compact.gc.metalness ?? 0.05,
            edgeOutline: compact.gc.edgeOutline ?? true,
            edgeOutlineOpacity: compact.gc.edgeOutlineOpacity ?? 0.2,
            textColor: compact.gc.textColor ?? '#000000',
          } as GlobalCustomization)
        : undefined,
      showDimensions: compact.sd !== undefined ? compact.sd : undefined,
      showLetters: compact.sl !== undefined ? compact.sl : undefined,
      cameraPreset: compact.cp,
      explodeProgress: compact.ep,
      extractedBrickIds: compact.ex,
      autoRotate: compact.ar,
    };

    return { isTeachingMode, isStudentReadOnly, payload };
  } catch (err) {
    console.warn('Failed to parse shared design parameters:', err);
    return { isTeachingMode, isStudentReadOnly, payload: null };
  }
}

/**
 * Capture high-resolution screenshot of the 3D canvas (pure design without any UI)
 */
export function captureCanvasImage(
  renderer: THREE.WebGLRenderer,
  scene: THREE.Scene,
  camera: THREE.PerspectiveCamera,
  options: {
    transparent?: boolean;
    scale?: number;
    backgroundColor?: string;
  } = {}
): Promise<string> {
  return new Promise((resolve) => {
    const originalSize = new THREE.Vector2();
    renderer.getSize(originalSize);
    const originalPixelRatio = renderer.getPixelRatio();
    const originalBg = scene.background;

    const scale = options.scale || 2; // Default 2x for ultra sharp / 4K
    const targetWidth = originalSize.x * scale;
    const targetHeight = originalSize.y * scale;

    if (options.transparent) {
      scene.background = null;
    } else if (options.backgroundColor) {
      scene.background = new THREE.Color(options.backgroundColor);
    }

    renderer.setSize(targetWidth, targetHeight, false);
    renderer.setPixelRatio(1);
    renderer.render(scene, camera);

    const dataUrl = renderer.domElement.toDataURL('image/png', 1.0);

    // Restore original renderer and scene state
    scene.background = originalBg;
    renderer.setSize(originalSize.x, originalSize.y, false);
    renderer.setPixelRatio(originalPixelRatio);
    renderer.render(scene, camera);

    resolve(dataUrl);
  });
}

/**
 * Download a data URL as a file
 */
export function downloadFile(dataUrl: string, filename: string) {
  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

/**
 * Export the current 3D brick scene as a standard .GLB file
 */
export function exportSceneToGLB(
  scene: THREE.Scene,
  filename = '10-brick-cube-design.glb'
): Promise<void> {
  return new Promise((resolve, reject) => {
    // Clone or filter meshes belonging to bricks
    const exportGroup = new THREE.Group();
    exportGroup.name = '10_Brick_Cube_Assembly';

    scene.traverse((child) => {
      if (child instanceof THREE.Mesh && child.geometry) {
        // Exclude ground planes or grid helpers
        if (child.name.includes('ground') || child.geometry.type === 'PlaneGeometry') {
          return;
        }
        const clonedMesh = child.clone();
        exportGroup.add(clonedMesh);
      }
    });

    const exporter = new GLTFExporter();
    exporter.parse(
      exportGroup,
      (gltf) => {
        const output = gltf as ArrayBuffer;
        const blob = new Blob([output], { type: 'model/gltf-binary' });
        const url = URL.createObjectURL(blob);
        downloadFile(url, filename);
        URL.revokeObjectURL(url);
        resolve();
      },
      (error) => {
        console.error('An error occurred while exporting GLTF/GLB:', error);
        reject(error);
      },
      { binary: true }
    );
  });
}
