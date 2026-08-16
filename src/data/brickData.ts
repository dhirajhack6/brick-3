import { BrickData } from '../types';

export const BRICKS_DATA: BrickData[] = [
  // --- LAYER 1: BASE FOUNDATION (FULL 10" LENGTH BRICKS F & C) ---
  // Y: -6.25 to -3.75 (Center Y = -5.0, Height = 2.5")
  {
    id: 'brick-f',
    letter: 'F',
    name: 'Brick F (Base Foundation - Front)',
    layer: 1,
    layerSpan: [1],
    dimensions: { height: 2.5, breadth: 5.0, length: 10.0 },
    size: [10.0, 2.5, 5.0],
    defaultPosition: [0, -5.0, 2.5],
    slideDirection: [0, -0.2, 1.0],
    slideDistance: 7.5,
    orientation: 'flat-X',
    letterFace: '+X',
    letterOffset: [0.35, 0.5],
    letterPosition: [0, 0],
  },
  {
    id: 'brick-c',
    letter: 'C',
    name: 'Brick C (Base Foundation - Rear)',
    layer: 1,
    layerSpan: [1],
    dimensions: { height: 2.5, breadth: 5.0, length: 10.0 },
    size: [10.0, 2.5, 5.0],
    defaultPosition: [0, -5.0, -2.5],
    slideDirection: [0, -0.2, -1.0],
    slideDistance: 7.5,
    orientation: 'flat-X',
    letterFace: '+X',
    letterOffset: [0.75, 0.5],
    letterPosition: [0, 0],
  },

  // --- LAYERS 2 & 3: LOWER-MID TOWER ---
  // Left Side: Vertical Standing Bricks G & A (Span Layers 2 & 3: Y = -3.75 to +1.25, Height = 5.0", Center Y = -1.25)
  {
    id: 'brick-g',
    letter: 'G',
    name: 'Brick G (Left Outer Standing)',
    layer: 2,
    layerSpan: [2, 3],
    dimensions: { height: 2.5, breadth: 5.0, length: 10.0 },
    size: [2.5, 5.0, 10.0],
    defaultPosition: [-3.75, -1.25, 0],
    slideDirection: [-1.0, 0, 0],
    slideDistance: 7.5,
    orientation: 'standing-Z',
    letterFace: '+Z',
    letterOffset: [0.75, 0.35],
    letterPosition: [0, 0],
     letterScale: 0.7,
  },
  {
  id: 'brick-a',
  letter: 'A',
  name: 'Brick A (Left Inner Standing)',
  layer: 2,
  layerSpan: [2, 3],

  dimensions: {
    height: 2.5,
    breadth: 5.0,
    length: 10.0
  },

  size: [2.5, 5.0, 10.0],

  defaultPosition: [-1.25, -1.25, 0],

  slideDirection: [-0.4, 0, 1.0],

  slideDistance: 7.5,

  orientation: 'standing-Z',

  letterFace: '+Z',

  letterOffset: [0.75, 0.35],

  letterPosition: [0, 0],

  letterScale: 0.45,

  // ADD COLOR HERE
  color: '#f3513b'
},

  // Right Side: Horizontal Flat Bricks B (Layer 2) & D (Layer 3)
  {
    id: 'brick-D',
    letter: 'D',
    name: 'Brick D (Right Lower Flat - Red)',
    layer: 2,
    layerSpan: [2],
    dimensions: { height: 2.5, breadth: 5.0, length: 10.0 },
    size: [5.0, 2.5, 10.0],
    defaultPosition: [2.5, -2.5, 0],
    slideDirection: [0, 0, 1.0],
    slideDistance: 7.5,
    orientation: 'flat-Z',
    letterFace: '+X',
    letterOffset: [0.75, 0.5],
    letterPosition: [0, 0],
  },
  {
    id: 'brick-d',
    letter: 'B',
    name: 'Brick B (Right Mid Flat)',
    layer: 3,
    layerSpan: [3],
    dimensions: { height: 2.5, breadth: 5.0, length: 10.0 },
    size: [5.0, 2.5, 10.0],
    defaultPosition: [2.5, 0.0, 0],
    slideDirection: [1.0, 0, 0.4],
    slideDistance: 7.5,
    orientation: 'flat-Z',
    letterFace: '+Z',
    letterOffset: [0.5, 0.5],
    letterPosition: [0, 0],
    
  },

  // --- LAYERS 4 & 5: UPPER-TOP TOWER ---
  // Left Side: Horizontal Flat Bricks I (Layer 4) & J (Layer 5)
  {
    id: 'brick-i',
    letter: 'I',
    name: 'Brick I (Left Upper Flat)',
    layer: 4,
    layerSpan: [4],
    dimensions: { height: 2.5, breadth: 5.0, length: 10.0 },
    size: [5.0, 2.5, 10.0],
    defaultPosition: [-2.5, 2.5, 0],
    slideDirection: [-1.0, 0.25, 0],
    slideDistance: 7.5,
    orientation: 'flat-Z',
    letterFace: '+Z',
    letterOffset: [0.75, 0.5],
    letterPosition: [0, 0],
  },
  {
    id: 'brick-j',
    letter: 'J',
    name: 'Brick J (Left Top Flat)',
    layer: 5,
    layerSpan: [5],
    dimensions: { height: 2.5, breadth: 5.0, length: 10.0 },
    size: [5.0, 2.5, 10.0],
    defaultPosition: [-2.5, 5.0, 0],
    slideDirection: [-0.5, 1.0, 0],
    slideDistance: 7.5,
    orientation: 'flat-Z',
    letterFace: '+Y',
    letterOffset: [0.5, 0.72],
    letterPosition: [0, 0],
  },

  // Right Side: Vertical Standing Bricks H & E (Span Layers 4 & 5: Y = +1.25 to +6.25, Height = 5.0", Center Y = +3.75)
  {
    id: 'brick-h',
    letter: 'H',
    name: 'Brick H (Right Center Standing)',
    layer: 5,
    layerSpan: [4, 5],
    dimensions: { height: 2.5, breadth: 5.0, length: 10.0 },
    size: [2.5, 5.0, 10.0],
    defaultPosition: [1.25, 3.75, 0],
    slideDirection: [0.2, 1.0, 0],
    slideDistance: 7.5,
    orientation: 'standing-Z',
    letterFace: '+Y',
    letterOffset: [0.5, 0.72],
    letterPosition: [0, 0],
  },
  {
    id: 'brick-e',
    letter: 'E',
    name: 'Brick E (Right Outer Standing)',
    layer: 5,
    layerSpan: [4, 5],
    dimensions: { height: 2.5, breadth: 5.0, length: 10.0 },
    size: [2.5, 5.0, 10.0],
    defaultPosition: [3.75, 3.75, 0],
    slideDirection: [1.0, 0.4, 0],
    slideDistance: 7.5,
    orientation: 'standing-Z',
    letterFace: '+Y',
    letterOffset: [0.5, 0.72],
    letterPosition: [0, 0],
  }
];

export const TOTAL_CUBE_DIMENSIONS = {
  width: 10.0,
  height: 12.5,
  depth: 10.0,
  volume: 1250.0,
  brickCount: 10,
  brickVolume: 125.0
};
