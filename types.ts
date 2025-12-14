export enum ShapeType {
  HEART = 'HEART',
  FLOWER = 'FLOWER',
  SATURN = 'SATURN',
  BUDDHA = 'BUDDHA',
  FIREWORKS = 'FIREWORKS',
  WATER = 'WATER',
  CLOUD = 'CLOUD',
  STEAM = 'STEAM',
  TREE = 'TREE',
  CUSTOM = 'CUSTOM' // For Gemini generated shapes
}

export interface ParticleConfig {
  count: number;
  color: string;
  size: number;
  speed: number;
}

export interface HandGestureState {
  distanceBetweenHands: number; // 0 to 1 (normalized)
  leftHandTension: number; // 0 (open) to 1 (fist)
  rightHandTension: number; // 0 (open) to 1 (fist)
  handsDetected: boolean;
  center: { x: number, y: number };
}

export interface Vector3 {
  x: number;
  y: number;
  z: number;
}

// Augment the global JSX namespace to include React Three Fiber elements.
// This resolves TypeScript errors where elements like <points> or <color> are not recognized.
declare global {
  namespace JSX {
    interface IntrinsicElements {
      points: any;
      bufferGeometry: any;
      bufferAttribute: any;
      pointsMaterial: any;
      color: any;
      group: any;
      mesh: any;
      ambientLight: any;
      pointLight: any;
      spotLight: any;
      primitive: any;
    }
  }
}
