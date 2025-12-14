import React, { useEffect, useRef, useState } from 'react';
import { HandGestureState } from '../types';

// Simple throttle helper to prevent UI from updating 60fps
function throttle<T extends (...args: any[]) => any>(func: T, limit: number): (...args: Parameters<T>) => void {
  let inThrottle: boolean;
  return function(this: any, ...args: Parameters<T>) {
    if (!inThrottle) {
      func.apply(this, args);
      inThrottle = true;
      setTimeout(() => inThrottle = false, limit);
    }
  };
}

export const useHandTracking = (videoRef: React.RefObject<HTMLVideoElement>) => {
  // State for UI updates (lower frequency)
  const [gestureState, setGestureState] = useState<HandGestureState>({
    distanceBetweenHands: 0.5,
    leftHandTension: 0,
    rightHandTension: 0,
    handsDetected: false,
    center: { x: 0, y: 0 }
  });

  // Ref for Animation Loop (high frequency, no re-renders)
  const gestureStateRef = useRef<HandGestureState>({
    distanceBetweenHands: 0.5,
    leftHandTension: 0,
    rightHandTension: 0,
    handsDetected: false,
    center: { x: 0, y: 0 }
  });

  // Create a throttled version of the state setter for the UI
  const updateUI = useRef(throttle((newState: HandGestureState) => {
    setGestureState(newState);
  }, 50)).current;

  useEffect(() => {
    let handLandmarker: any = null;
    let animationFrameId: number;
    let lastVideoTime = -1;

    const setupMediaPipe = async () => {
      // @ts-ignore
      const { HandLandmarker, FilesetResolver } = await import("https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision/vision_bundle.js");
      
      const vision = await FilesetResolver.forVisionTasks(
        "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.0/wasm"
      );

      handLandmarker = await HandLandmarker.createFromOptions(vision, {
        baseOptions: {
          modelAssetPath: `https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task`,
          delegate: "GPU"
        },
        runningMode: "VIDEO",
        numHands: 2
      });
      
      detect();
    };

    const detect = () => {
      if (videoRef.current && videoRef.current.readyState >= 2 && handLandmarker) {
        if (videoRef.current.currentTime !== lastVideoTime) {
          const results = handLandmarker.detectForVideo(videoRef.current, performance.now());
          processResults(results);
          lastVideoTime = videoRef.current.currentTime;
        }
      }
      animationFrameId = requestAnimationFrame(detect);
    };

    const processResults = (results: any) => {
      const landmarks = results.landmarks;
      
      // Default to previous state ref to avoid jitter when hands briefly disappear
      let newState: HandGestureState = {
        ...gestureStateRef.current,
        handsDetected: false
      };

      if (landmarks && landmarks.length > 0) {
        newState.handsDetected = true;
        
        let totalX = 0;
        let totalY = 0;
        let points = 0;

        landmarks.forEach((hand: any[]) => {
           const wrist = hand[0];
           const indexTip = hand[8];
           const middleMcp = hand[9]; // Middle finger knuckle

           // Calculate scale reference (Wrist to Middle Knuckle)
           const palmSize = Math.sqrt(
               Math.pow(middleMcp.x - wrist.x, 2) + Math.pow(middleMcp.y - wrist.y, 2)
           );

           // Calculate active distance (Wrist to Index Tip)
           const tipDistance = Math.sqrt(
               Math.pow(indexTip.x - wrist.x, 2) + Math.pow(indexTip.y - wrist.y, 2)
           );

           // Ratio: ~2.0+ is open hand, <1.2 is fist
           // We use a safe range to map to tension 0..1
           const ratio = tipDistance / (palmSize || 0.01);
           
           // Map ratio to tension: 
           // Ratio <= 1.2 -> Tension 1.0 (Closed)
           // Ratio >= 2.2 -> Tension 0.0 (Open)
           const rawTension = 1 - (Math.min(2.2, Math.max(1.2, ratio)) - 1.2) / 1.0;
           
           // Smooth step for cleaner values
           const tension = rawTension * rawTension * (3 - 2 * rawTension);

           totalX += wrist.x;
           totalY += wrist.y;
           points++;

           // Assign to left/right roughly based on x (mirror view)
           if (wrist.x < 0.5) {
             newState.leftHandTension = tension; 
           } else {
             newState.rightHandTension = tension;
           }
        });

        if (landmarks.length === 2) {
             const hand1 = landmarks[0][0]; 
             const hand2 = landmarks[1][0]; 
             const dist = Math.sqrt(Math.pow(hand1.x - hand2.x, 2) + Math.pow(hand1.y - hand2.y, 2));
             // Normalize: Max typical screen dist is ~1.5
             // If hands are very close, min 0.1
             newState.distanceBetweenHands = Math.min(1.5, Math.max(0.1, dist));
        } else {
            // One hand: Use a default or keep previous distance
            // We'll keep previous distance to avoid snapping
        }
        
        newState.center = { x: totalX / points, y: totalY / points };
      }

      // Update Ref immediately for Animation Loop
      gestureStateRef.current = newState;
      
      // Update UI State (throttled)
      updateUI(newState);
    };

    setupMediaPipe();

    return () => {
      cancelAnimationFrame(animationFrameId);
      if (handLandmarker) handLandmarker.close();
    };
  }, [videoRef]);

  return { gestureState, gestureStateRef };
};