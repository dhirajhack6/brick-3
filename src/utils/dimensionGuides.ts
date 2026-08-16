import * as THREE from 'three';

/**
 * Creates 3D ruler lines and dimension markers
 */
export function createDimensionGuides(): THREE.Group {
  const group = new THREE.Group();
  group.name = 'dimension-guides';

  const lineMaterial = new THREE.LineDashedMaterial({
    color: 0x3b82f6,
    dashSize: 0.3,
    gapSize: 0.15,
    linewidth: 2,
    transparent: true,
    opacity: 0.85,
  });

  const solidLineMaterial = new THREE.LineBasicMaterial({
    color: 0x2563eb,
    linewidth: 2,
    transparent: true,
    opacity: 0.9,
  });

  // Helper to create a 3D line
  const addRuler = (
    p1: [number, number, number],
    p2: [number, number, number],
    label: string,
    offsetDir: [number, number, number] = [0, 0, 0]
  ) => {
    const points = [
      new THREE.Vector3(...p1),
      new THREE.Vector3(...p2),
    ];
    const geom = new THREE.BufferGeometry().setFromPoints(points);
    const line = new THREE.Line(geom, solidLineMaterial);
    group.add(line);

    // End tick marks
    const tickLen = 0.4;
    const addTick = (p: [number, number, number]) => {
      const tg = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(p[0] - tickLen * offsetDir[0], p[1] - tickLen * offsetDir[1], p[2] - tickLen * offsetDir[2]),
        new THREE.Vector3(p[0] + tickLen * offsetDir[0], p[1] + tickLen * offsetDir[1], p[2] + tickLen * offsetDir[2]),
      ]);
      const tick = new THREE.Line(tg, solidLineMaterial);
      group.add(tick);
    };
    addTick(p1);
    addTick(p2);

    // Add Sprite text label
    const sprite = createTextSprite(label, '#2563eb');
    const midX = (p1[0] + p2[0]) / 2 + offsetDir[0] * 0.8;
    const midY = (p1[1] + p2[1]) / 2 + offsetDir[1] * 0.8;
    const midZ = (p1[2] + p2[2]) / 2 + offsetDir[2] * 0.8;
    sprite.position.set(midX, midY, midZ);
    group.add(sprite);
  };

  // 1. Overall Model Width (10.0" along X)
  addRuler([-5, -7.0, 5.8], [5, -7.0, 5.8], '10.0" Width', [0, 1, 0]);

  // 2. Overall Model Height (12.5" along Y)
  addRuler([-5.8, -6.25, 5.8], [-5.8, 6.25, 5.8], '12.5" Total Height', [1, 0, 0]);

  // 3. Overall Model Length / Depth (10.0" along Z)
  addRuler([5.8, -7.0, -5], [5.8, -7.0, 5], '10.0" Depth / Length', [0, 1, 0]);

  // 4. Brick standard height indicator (2.5" layer)
  addRuler([5.6, 3.75, 5.6], [5.6, 6.25, 5.6], '2.5" Brick Height', [0, 0, 1]);

  // 5. Brick standard breadth indicator (5.0" breadth)
  addRuler([-5, 6.8, 5.6], [0, 6.8, 5.6], '5.0" Brick Breadth', [0, 1, 0]);

  // Bounding box dashed wireframe for the full 10x12.5x10 model
  const boxGeom = new THREE.BoxGeometry(10, 12.5, 10);
  const edges = new THREE.EdgesGeometry(boxGeom);
  const wireframe = new THREE.LineSegments(
    edges,
    new THREE.LineBasicMaterial({ color: 0x94a3b8, transparent: true, opacity: 0.35 })
  );
  group.add(wireframe);

  return group;
}

/**
 * Creates 3D text sprite for dimension labels
 */
export function createTextSprite(text: string, color = '#1e293b'): THREE.Sprite {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    // Pill background
    ctx.fillStyle = 'rgba(255, 255, 255, 0.94)';
    ctx.beginPath();
    ctx.roundRect(16, 16, canvas.width - 32, canvas.height - 32, 28);
    ctx.fill();

    ctx.strokeStyle = color;
    ctx.lineWidth = 6;
    ctx.stroke();

    // Text
    ctx.font = 'bold 44px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
    ctx.fillStyle = color;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, canvas.width / 2, canvas.height / 2);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;

  const spriteMaterial = new THREE.SpriteMaterial({
    map: texture,
    transparent: true,
    depthTest: false,
  });

  const sprite = new THREE.Sprite(spriteMaterial);
  sprite.scale.set(3.2, 0.8, 1);
  return sprite;
}
