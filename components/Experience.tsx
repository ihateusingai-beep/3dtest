import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { HandGestureState, ShapeType, Vector3 } from '../types';
import { generateShapePoints } from '../utils/shapes';

interface ExperienceProps {
  shapeType: ShapeType;
  particleColor: string;
  gestureStateRef: React.MutableRefObject<HandGestureState>;
  customPoints?: Vector3[];
}

const PARTICLE_COUNT = 5000;

export const Experience: React.FC<ExperienceProps> = ({ shapeType, particleColor, gestureStateRef, customPoints }) => {
  const pointsRef = useRef<THREE.Points>(null);
  
  // Physics state for smoothing
  const currentExpansion = useRef(1.0);
  const currentTension = useRef(0.0);
  
  // Target positions array (where particles WANT to be)
  const targetPositions = useMemo(() => {
    return generateShapePoints(shapeType, PARTICLE_COUNT, customPoints);
  }, [shapeType, customPoints]);

  // Current positions (actual buffer)
  const positions = useMemo(() => {
    return new Float32Array(PARTICLE_COUNT * 3);
  }, []);

  useFrame((state, delta) => {
    if (!pointsRef.current) return;

    // Read directly from ref to avoid React render cycle
    const { distanceBetweenHands, leftHandTension, rightHandTension, handsDetected } = gestureStateRef.current;
    
    // 1. Calculate Target Physics Values
    // Distance controls max size (Orbit radius)
    // Tension controls condensation (Pull towards center)
    
    // Base scale from arm spread (0.1 to 1.5 -> mapped to 0.5 to 5.0)
    const armSpreadScale = handsDetected ? Math.max(0.5, distanceBetweenHands * 3.5) : 1.5;
    
    const avgTension = (leftHandTension + rightHandTension) / (handsDetected ? 2 : 1);
    
    // If tension is high (closed fists), we condense the particles (reduce scale).
    // This creates an "implosion" charging effect.
    // scale = armSpread * (1 - tension * 0.7)
    // So full tension shrinks it to 30% size, creating density.
    const targetScale = armSpreadScale * (1.0 - avgTension * 0.65);

    // 2. Smooth Values (Lerp) for organic feel
    currentExpansion.current = THREE.MathUtils.lerp(currentExpansion.current, targetScale, 0.1);
    currentTension.current = THREE.MathUtils.lerp(currentTension.current, avgTension, 0.1);

    const scaleFactor = currentExpansion.current;
    const tensionFactor = currentTension.current;
    const time = state.clock.getElapsedTime();

    const positionsAttribute = pointsRef.current.geometry.attributes.position;

    // Optional: Dynamic color or size based on tension could go here
    // But we stick to position physics.

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const i3 = i * 3;

      // Original Target
      let tx = targetPositions[i3];
      let ty = targetPositions[i3 + 1];
      let tz = targetPositions[i3 + 2];

      // 4. Shape-Specific Dynamic Modifiers (Before scaling)
      if (shapeType === ShapeType.SATURN) {
         const angle = time * 0.3 + (i * 0.001);
         // Rotate rings
         const x = tx; const z = tz;
         tx = x * Math.cos(angle) - z * Math.sin(angle);
         tz = x * Math.sin(angle) + z * Math.cos(angle);
      } else if (shapeType === ShapeType.FIREWORKS) {
         // Pulsing
         const pulse = Math.sin(time * 2 + tx) * 0.2 + 1;
         tx *= pulse; ty *= pulse; tz *= pulse;
      } else if (shapeType === ShapeType.WATER) {
         // Wave motion
         ty += Math.sin(tx * 0.5 + time * 2) * 0.3;
      } else if (shapeType === ShapeType.STEAM) {
         // Rising smoke
         ty += Math.sin(time + tx) * 0.5;
      }

      // 5. Apply Global Interaction Scale (Expansion/Condensation)
      tx *= scaleFactor;
      ty *= scaleFactor;
      tz *= scaleFactor;

      // 6. Tension Noise / Jitter
      // High tension adds chaotic energy (vibration)
      if (tensionFactor > 0.05) {
          const vibration = tensionFactor * 0.15; 
          tx += (Math.random() - 0.5) * vibration;
          ty += (Math.random() - 0.5) * vibration;
          tz += (Math.random() - 0.5) * vibration;
      }

      // 7. Physics Integration (Move current pos towards target)
      const px = positionsAttribute.getX(i);
      const py = positionsAttribute.getY(i);
      const pz = positionsAttribute.getZ(i);

      // Spring stiffness: 
      // High tension = Tighter control (snappier)
      // Low tension = Floaty
      const lerpSpeed = 0.08 + (tensionFactor * 0.1);

      positionsAttribute.setX(i, px + (tx - px) * lerpSpeed);
      positionsAttribute.setY(i, py + (ty - py) * lerpSpeed);
      positionsAttribute.setZ(i, pz + (tz - pz) * lerpSpeed);
    }

    positionsAttribute.needsUpdate = true;
    
    // Global Rotation
    // High tension slows down rotation (concentration)
    const rotationSpeed = handsDetected ? (0.2 * (1 - tensionFactor)) : 0.1;
    pointsRef.current.rotation.y += delta * rotationSpeed;
    
    // Tilt based on hand imbalance
    if (handsDetected) {
        const tiltTarget = (leftHandTension - rightHandTension) * 0.5;
        pointsRef.current.rotation.z = THREE.MathUtils.lerp(pointsRef.current.rotation.z, tiltTarget, 0.05);
    }
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={PARTICLE_COUNT}
          array={positions}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        attach="material"
        size={0.06} // Slightly smaller for crisper look
        color={particleColor}
        sizeAttenuation
        transparent
        opacity={0.8}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </points>
  );
};