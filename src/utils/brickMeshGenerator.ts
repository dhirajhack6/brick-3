import * as THREE from 'three';
import { BrickCustomization, BrickData, GlobalCustomization } from '../types';

/**
 * Creates high-resolution canvas texture for debossed letter on brick faces
 */
export function createLetterTexture(
  letter: string,
  baseColorHex: string,
  width: number,
  height: number,
  textColor = '#000000',
  letterOffset?: [number, number],
  letterFace: '+Y' | '-Y' | '+X' | '-X' | '+Z' | '-Z' = '+Y',
  letterRotation = 0,
  letterScale = 1.0,
  customLetterColor?: string
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  // High-res texture for ultra-sharp debossing
  const res = 1024;
  canvas.width = res;
  canvas.height = Math.max(256, Math.round(res * (height / width)));

  const ctx = canvas.getContext('2d');
  if (!ctx) return new THREE.CanvasTexture(canvas);

  // Background base color
  ctx.fillStyle = baseColorHex;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Subtle material noise/grain for realistic matte architectural texture
  const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const data = imgData.data;
  for (let i = 0; i < data.length; i += 4) {
    const grain = (Math.random() - 0.5) * 6;
    data[i] = Math.min(255, Math.max(0, data[i] + grain));
    data[i + 1] = Math.min(255, Math.max(0, data[i + 1] + grain));
    data[i + 2] = Math.min(255, Math.max(0, data[i + 2] + grain));
  }
  ctx.putImageData(imgData, 0, 0);

  // Draw debossed lettering with exact placement, rotation, and physical proportions
  if (letter && letter.trim()) {
    // Determine letter center coordinates (normalized 0 to 1)
    let u = 0.5;
    let v = 0.5;

    if (letterOffset) {
      u = Math.min(0.95, Math.max(0.05, letterOffset[0]));
      v = Math.min(0.95, Math.max(0.05, letterOffset[1]));
    } else {
      // Default face-specific offsets
      if (letterFace === '+Y') {
        u = 0.5;
        v = 0.72; // Front portion of top surface (+Z direction)
      } else if (letterFace === '-X') {
        u = 0.75; // Front portion of left wall (+Z direction)
        v = height >= 4.0 ? 0.38 : 0.5; // Standing bricks vs flat bricks
      } else if (letterFace === '+Z') {
        u = 0.5;
        v = 0.5;
      } else if (letterFace === '+X') {
        u = 0.28;
        v = height >= 4.0 ? 0.38 : 0.5;
      }
    }

    const cx = canvas.width * u;
    const cy = canvas.height * v;

    // Calculate font size in canvas pixels to maintain consistent physical size in 3D
    let baseFontSize = 340;
    if (letterFace === '+Y') {
      baseFontSize = width <= 3.0 ? Math.round(canvas.width * 0.56) : Math.round(canvas.width * 0.32);
    } else if (letterFace === '-X' || letterFace === '+X') {
      baseFontSize = height >= 4.0 ? Math.round(canvas.height * 0.32) : Math.round(canvas.height * 0.62);
    } else {
      baseFontSize = Math.round(canvas.height * 0.62);
    }

    // Auto-scale font down smoothly if multiple characters are typed
    const charCount = letter.length;
    let charScale = 1.0;
    if (charCount === 2) charScale = 0.85;
    else if (charCount === 3) charScale = 0.65;
    else if (charCount >= 4) charScale = Math.max(0.35, 2.2 / charCount);

    const effectiveFontSize = Math.max(20, Math.round(baseFontSize * charScale * (letterScale || 1.0)));
    const activeTextColor = customLetterColor || textColor || '#000000';

    ctx.save();
    ctx.translate(cx, cy);

    // Apply rotation in any direction (0°, 90°, 180°, 270° or arbitrary angle)
    if (letterRotation) {
      ctx.rotate((letterRotation * Math.PI) / 180);
    }

    ctx.font = `900 ${effectiveFontSize}px "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    // 1. Subtle bottom-right highlight to simulate recessed cavity rim
    ctx.shadowColor = 'rgba(255, 255, 255, 0.28)';
    ctx.shadowBlur = effectiveFontSize * 0.02;
    ctx.shadowOffsetX = effectiveFontSize * 0.015;
    ctx.shadowOffsetY = effectiveFontSize * 0.02;
    ctx.fillStyle = activeTextColor;
    ctx.fillText(letter, 0, 0);

    // 2. Deep inner shadow for realistic physical debossing
    ctx.shadowColor = 'rgba(0, 0, 0, 0.92)';
    ctx.shadowBlur = effectiveFontSize * 0.05;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = effectiveFontSize * 0.025;

    // 3. Crisp bold dark fill
    ctx.fillStyle = activeTextColor;
    ctx.fillText(letter, 0, 0);

    // 4. Solid stroke definition
    ctx.strokeStyle = activeTextColor;
    ctx.lineWidth = Math.max(1, effectiveFontSize * 0.035);
    ctx.strokeText(letter, 0, 0);

    // 5. Final sharp solid pass
    ctx.shadowColor = 'transparent';
    ctx.fillStyle = activeTextColor;
    ctx.fillText(letter, 0, 0);

    ctx.restore();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.anisotropy = 8;
  texture.needsUpdate = true;
  return texture;
}

/**
 * Creates beveled geometry with subtle rounded corner chamfer
 */
export function createBeveledBoxGeometry(
  width: number,
  height: number,
  depth: number,
  bevelRadius = 0.08,
  smoothness = 3
): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  const w = width - bevelRadius * 2;
  const h = height - bevelRadius * 2;
  const r = bevelRadius;

  shape.moveTo(-w / 2, -h / 2 + r);
  shape.lineTo(-w / 2, h / 2 - r);
  shape.quadraticCurveTo(-w / 2, h / 2, -w / 2 + r, h / 2);
  shape.lineTo(w / 2 - r, h / 2);
  shape.quadraticCurveTo(w / 2, h / 2, w / 2, h / 2 - r);
  shape.lineTo(w / 2, -h / 2 + r);
  shape.quadraticCurveTo(w / 2, -h / 2, w / 2 - r, -h / 2);
  shape.lineTo(-w / 2 + r, -h / 2);
  shape.quadraticCurveTo(-w / 2, -h / 2, -w / 2, -h / 2 + r);

  const extrudeSettings: THREE.ExtrudeGeometryOptions = {
    depth: depth - bevelRadius * 2,
    bevelEnabled: true,
    bevelSegments: smoothness,
    steps: 1,
    bevelSize: r,
    bevelThickness: r,
  };

  const geom = new THREE.ExtrudeGeometry(shape, extrudeSettings);
  geom.center();
  geom.computeVertexNormals();
  return geom;
}

/**
 * Builds the complete multi-material mesh for a brick with exact face mapping
 */
export function buildBrickMesh(
  brick: BrickData,
  colorHex: string,
  showLetters = true,
  customization?: BrickCustomization,
  globalCustom?: GlobalCustomization
): THREE.Mesh {
  const size = customization?.sizeOverride || brick.size;
  const [w, h, d] = size;
  const letter = customization?.letter !== undefined ? customization.letter : brick.letter;
  const letterFace = customization?.letterFace || brick.letterFace;

  const roughness = globalCustom?.roughness ?? 0.42;
  const metalness = globalCustom?.metalness ?? 0.05;
  const textColor = globalCustom?.textColor ?? '#000000';
  const isWireframe = customization?.wireframe ?? false;
  const opacity = customization?.opacity ?? 1.0;
  const transparent = opacity < 1.0;

  // BoxGeometry with slight segment subdivision
  const geometry = new THREE.BoxGeometry(w, h, d, 2, 2, 2);

  // Default clean matte material for plain faces
  const baseMaterial = new THREE.MeshStandardMaterial({
    color: new THREE.Color(colorHex),
    roughness,
    metalness,
    wireframe: isWireframe,
    transparent,
    opacity,
  });

  if (!showLetters || !letter || isWireframe) {
    const mesh = new THREE.Mesh(geometry, baseMaterial);
    mesh.castShadow = !transparent;
    mesh.receiveShadow = true;
    mesh.userData = { brickId: brick.id, defaultColor: colorHex };

    // Subtle edge seam line
    if (globalCustom?.edgeOutline !== false && !isWireframe) {
      const edges = new THREE.EdgesGeometry(geometry, 25);
      const line = new THREE.LineSegments(
        edges,
        new THREE.LineBasicMaterial({
          color: 0x000000,
          transparent: true,
          opacity: globalCustom?.edgeOutlineOpacity ?? 0.18,
          linewidth: 1,
        })
      );
      mesh.add(line);
    }
    return mesh;
  }

  // Face indices for BoxGeometry:
  // 0: +X, 1: -X, 2: +Y, 3: -Y, 4: +Z, 5: -Z
  let targetFaceIndex = 2; // default +Y
  let faceWidth = w;
  let faceHeight = d;

  switch (letterFace) {
    case '+X':
      targetFaceIndex = 0;
      faceWidth = d;
      faceHeight = h;
      break;
    case '-X':
      targetFaceIndex = 1;
      faceWidth = d;
      faceHeight = h;
      break;
    case '+Y':
      targetFaceIndex = 2;
      faceWidth = w;
      faceHeight = d;
      break;
    case '-Y':
      targetFaceIndex = 3;
      faceWidth = w;
      faceHeight = d;
      break;
    case '+Z':
      targetFaceIndex = 4;
      faceWidth = w;
      faceHeight = h;
      break;
    case '-Z':
      targetFaceIndex = 5;
      faceWidth = w;
      faceHeight = h;
      break;
  }

  const letterOffset = customization?.letterOffset || brick.letterOffset;
  const letterRotation = customization?.letterRotation !== undefined ? customization.letterRotation : (brick.letterRotation || 0);
  const letterScale = customization?.letterScale !== undefined ? customization.letterScale : (brick.letterScale || 1.0);
  const customLetterColor = customization?.letterColor || brick.letterColor;

  const texture = createLetterTexture(
    letter,
    colorHex,
    faceWidth,
    faceHeight,
    textColor,
    letterOffset,
    letterFace,
    letterRotation,
    letterScale,
    customLetterColor
  );

  const letterMaterial = new THREE.MeshStandardMaterial({
    map: texture,
    roughness,
    metalness,
    transparent,
    opacity,
  });

  // Array of 6 materials for the 6 faces
  const materials: THREE.Material[] = [];
  for (let i = 0; i < 6; i++) {
    if (i === targetFaceIndex) {
      materials.push(letterMaterial);
    } else {
      materials.push(baseMaterial.clone());
    }
  }

  const mesh = new THREE.Mesh(geometry, materials);
  mesh.castShadow = !transparent;
  mesh.receiveShadow = true;
  mesh.userData = { brickId: brick.id, defaultColor: colorHex };

  // Subtle architectural seam line on edges
  if (globalCustom?.edgeOutline !== false) {
    const edges = new THREE.EdgesGeometry(geometry, 25);
    const line = new THREE.LineSegments(
      edges,
      new THREE.LineBasicMaterial({
        color: 0x000000,
        transparent: true,
        opacity: globalCustom?.edgeOutlineOpacity ?? 0.2,
        linewidth: 1,
      })
    );
    mesh.add(line);
  }

  return mesh;
}
