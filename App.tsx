import React, { useState, useRef, Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Environment } from '@react-three/drei';
import { Experience } from './components/Experience';
import { Interface } from './components/Interface';
import { useHandTracking } from './hooks/useHandTracking';
import { ShapeType, Vector3 } from './types';

export default function App() {
  const [currentShape, setCurrentShape] = useState<ShapeType>(ShapeType.HEART);
  const [particleColor, setParticleColor] = useState<string>('#ff0066');
  const [customPoints, setCustomPoints] = useState<Vector3[]>([]);
  
  const videoRef = useRef<HTMLVideoElement>(null);
  // Destructure both state (for UI) and ref (for 3D loop)
  const { gestureState, gestureStateRef } = useHandTracking(videoRef);

  const handleCustomShape = (points: Vector3[]) => {
      setCustomPoints(points);
      setCurrentShape(ShapeType.CUSTOM);
      setParticleColor('#00ffff'); // Switch color to indicate new shape
  };

  return (
    <div className="relative w-full h-screen bg-black">
      {/* Hidden Video for MediaPipe */}
      <video
        ref={videoRef}
        className="absolute top-0 left-0 w-32 h-24 object-cover opacity-20 pointer-events-none z-0 mix-blend-screen"
        autoPlay
        playsInline
        muted
        style={{ transform: 'scaleX(-1)' }} // Mirror mode
      />
      
      {/* 3D Scene */}
      <Canvas camera={{ position: [0, 0, 8], fov: 60 }}>
        <color attach="background" args={['#050505']} />
        <Suspense fallback={null}>
          <Experience 
            shapeType={currentShape}
            particleColor={particleColor}
            gestureStateRef={gestureStateRef}
            customPoints={customPoints}
          />
          <Environment preset="city" />
          <OrbitControls enableZoom={false} enablePan={false} autoRotate={!gestureState.handsDetected} autoRotateSpeed={0.5} />
        </Suspense>
      </Canvas>

      {/* UI Overlay */}
      <Interface 
        currentShape={currentShape} 
        setShape={setCurrentShape}
        color={particleColor}
        setColor={setParticleColor}
        onCustomShapeGenerated={handleCustomShape}
      />
      
      {/* Gesture Indicator */}
      <div className="absolute bottom-6 left-6 pointer-events-none text-white/30 text-xs">
          <div>Status: {gestureState.handsDetected ? 'Hands Detected' : 'No Hands'}</div>
          <div className="flex gap-2 mt-1">
             <div className="w-20 bg-white/10 h-1 rounded overflow-hidden">
                <div className="bg-green-500 h-full transition-all duration-300" style={{ width: `${gestureState.distanceBetweenHands * 100}%` }}></div>
             </div>
             <span>Scale</span>
          </div>
          <div className="flex gap-2 mt-1">
             <div className="w-20 bg-white/10 h-1 rounded overflow-hidden">
                <div className="bg-red-500 h-full transition-all duration-300" style={{ width: `${((gestureState.leftHandTension + gestureState.rightHandTension)/2) * 100}%` }}></div>
             </div>
             <span>Tension</span>
          </div>
      </div>
    </div>
  );
}
