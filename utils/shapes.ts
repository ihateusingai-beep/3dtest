import { ShapeType, Vector3 } from '../types';

export const generateShapePoints = (type: ShapeType, count: number, customPoints?: Vector3[]): Float32Array => {
  const positions = new Float32Array(count * 3);

  for (let i = 0; i < count; i++) {
    let x = 0, y = 0, z = 0;
    const i3 = i * 3;

    if (type === ShapeType.CUSTOM && customPoints && customPoints.length > 0) {
      // Cycle through custom points
      const p = customPoints[i % customPoints.length];
      // Add some jitter
      x = p.x + (Math.random() - 0.5) * 0.2;
      y = p.y + (Math.random() - 0.5) * 0.2;
      z = p.z + (Math.random() - 0.5) * 0.2;
    } else {
      switch (type) {
        case ShapeType.HEART: {
          // Heart surface
          const t = Math.random() * Math.PI * 2;
          const u = Math.random() * Math.PI;
          // Scale factor
          const s = 0.5; 
          // Heart parametric equations
          x = 16 * Math.pow(Math.sin(t), 3) * Math.sin(u) * s * 0.2;
          y = (13 * Math.cos(t) - 5 * Math.cos(2*t) - 2 * Math.cos(3*t) - Math.cos(4*t)) * Math.sin(u) * s * 0.2;
          z = 8 * Math.cos(u) * s * 0.2;
          break;
        }
        case ShapeType.FLOWER: {
          const r = Math.sqrt(Math.random()) * 5;
          const theta = Math.random() * Math.PI * 2;
          const petals = 5;
          const petalShape = Math.sin(theta * petals);
          x = r * Math.cos(theta) * (0.5 + 0.5 * petalShape);
          y = r * Math.sin(theta) * (0.5 + 0.5 * petalShape);
          z = (Math.random() - 0.5) * 0.5;
          break;
        }
        case ShapeType.SATURN: {
          const isRing = Math.random() > 0.4;
          if (isRing) {
            const angle = Math.random() * Math.PI * 2;
            const dist = 3 + Math.random() * 2;
            x = Math.cos(angle) * dist;
            z = Math.sin(angle) * dist;
            y = (Math.random() - 0.5) * 0.1;
          } else {
            // Planet body
            const r = 1.5;
            const theta = Math.random() * Math.PI * 2;
            const phi = Math.acos(2 * Math.random() - 1);
            x = r * Math.sin(phi) * Math.cos(theta);
            y = r * Math.sin(phi) * Math.sin(theta);
            z = r * Math.cos(phi);
          }
          break;
        }
        case ShapeType.BUDDHA: {
            // Simplified "Meditating Figure" (Stack of spheres approximation)
            const r = Math.random();
            if (r < 0.3) {
                // Head
                const theta = Math.random() * Math.PI * 2;
                const phi = Math.acos(2 * Math.random() - 1);
                const rad = 0.6;
                x = rad * Math.sin(phi) * Math.cos(theta);
                y = rad * Math.sin(phi) * Math.sin(theta) + 2;
                z = rad * Math.cos(phi);
            } else if (r < 0.7) {
                // Body
                const theta = Math.random() * Math.PI * 2;
                const phi = Math.acos(2 * Math.random() - 1);
                const rad = 1.2;
                x = rad * Math.sin(phi) * Math.cos(theta) * 0.8;
                y = rad * Math.sin(phi) * Math.sin(theta) * 1.2 + 0.5;
                z = rad * Math.cos(phi) * 0.8;
            } else {
                 // Legs / Base
                 const theta = Math.random() * Math.PI * 2;
                 const rad = 2.0;
                 const h = Math.random() * 1;
                 x = rad * Math.cos(theta) * (1 - h/2);
                 y = h - 1.5;
                 z = rad * Math.sin(theta) * (1 - h/2);
            }
            break;
        }
        case ShapeType.FIREWORKS: {
          const theta = Math.random() * Math.PI * 2;
          const phi = Math.acos(2 * Math.random() - 1);
          const r = Math.random() * 4;
          x = r * Math.sin(phi) * Math.cos(theta);
          y = r * Math.sin(phi) * Math.sin(theta);
          z = r * Math.cos(phi);
          break;
        }
        case ShapeType.WATER: {
           const width = 8;
           const depth = 8;
           x = (Math.random() - 0.5) * width;
           z = (Math.random() - 0.5) * depth;
           // Sine wave initial
           const d = Math.sqrt(x*x + z*z);
           y = Math.sin(d) * 0.5 - 1;
           break;
        }
        case ShapeType.CLOUD: {
          // Clusters of spheres
          const centers = [
            {x: -2, y: 0, z: 0, r: 1.5},
            {x: 0, y: 0.5, z: 0, r: 2},
            {x: 2, y: 0, z: 0, r: 1.5},
          ];
          const center = centers[Math.floor(Math.random() * centers.length)];
          const theta = Math.random() * Math.PI * 2;
          const phi = Math.acos(2 * Math.random() - 1);
          const r = Math.random() * center.r;
          x = center.x + r * Math.sin(phi) * Math.cos(theta);
          y = center.y + r * Math.sin(phi) * Math.sin(theta);
          z = center.z + r * Math.cos(phi);
          break;
        }
        case ShapeType.STEAM: {
           // Cylinder rising
           const h = Math.random() * 6 - 3; // -3 to 3
           const r = 0.5 + (h + 3) * 0.2; // wider at top
           const theta = Math.random() * Math.PI * 2;
           x = r * Math.cos(theta) * Math.sqrt(Math.random());
           y = h;
           z = r * Math.sin(theta) * Math.sqrt(Math.random());
           break;
        }
        case ShapeType.TREE: {
            // Christmas Tree (Cone)
            const h = Math.random() * 6; // 0 to 6
            const r = (6 - h) * 0.4;
            const theta = Math.random() * Math.PI * 2;
            x = r * Math.cos(theta) * Math.random();
            y = h - 3;
            z = r * Math.sin(theta) * Math.random();
            break;
        }
        default: // Sphere
          const r = 3;
          const theta = Math.random() * Math.PI * 2;
          const phi = Math.acos(2 * Math.random() - 1);
          x = r * Math.sin(phi) * Math.cos(theta);
          y = r * Math.sin(phi) * Math.sin(theta);
          z = r * Math.cos(phi);
      }
    }

    positions[i3] = x;
    positions[i3 + 1] = y;
    positions[i3 + 2] = z;
  }

  return positions;
};
