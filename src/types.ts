export interface BrickData {
  id: string;
  letter: string;
  name: string;
  layer: number;
  layerSpan?: number[];

  dimensions: {
    height: number;
    breadth: number;
    length: number;
  };

  size: [number, number, number];
  defaultPosition: [number, number, number];

  slideDirection: [number, number, number];
  slideDistance: number;

  orientation:
    | 'flat-Z'
    | 'flat-X'
    | 'standing-Z'
    | 'standing-X'
    | 'upright-Y';

  letterFace:
    | '+Y'
    | '-Y'
    | '+X'
    | '-X'
    | '+Z'
    | '-Z';

  letterPosition?: [number, number];
  letterOffset?: [number, number];
  letterRotation?: number;
  letterScale?: number;
  letterColor?: string;

  // ADD THIS
  color?: string;
}

export interface BrickCanvasHandle {
  captureImage: (options?: any) => Promise<string>;
  exportGLB: (filename?: string) => Promise<any>;
  resetCamera: () => void;
}

export interface BrickCustomization {
  color?: string;
  letter?: string;
  letterFace?: '+Y' | '-Y' | '+X' | '-X' | '+Z' | '-Z';
  letterRotation?: number;
  letterScale?: number;
  letterColor?: string;
  letterOffset?: [number, number];
  positionOffset?: [number, number, number];
  sizeOverride?: [number, number, number];
  slideDistance?: number;
  slideDirection?: [number, number, number];
  hidden?: boolean;
  wireframe?: boolean;
  opacity?: number;
}

export type CameraPreset = 'reference' | 'isometric' | 'top' | 'front' | 'right' | 'left';

export interface GlobalCustomization {
  roughness: number;
  metalness: number;
  edgeOutline: boolean;
  edgeOutlineOpacity: number;
  textColor: string;
}

export interface LayerColorTheme {
  id: string;
  name: string;
  description: string;
  layerColors: Record<number, string>;
  specialColors?: Record<string, string>;
}