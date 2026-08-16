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