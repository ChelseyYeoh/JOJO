
import React, { useState, useCallback, useRef } from 'react';
import Scene from './components/Scene';
import HandTracker from './components/HandTracker';
import UIOverlay from './components/UIOverlay';
import { GestureType, HandData } from './types';

const App: React.FC = () => {
  const [isPowerOn, setIsPowerOn] = useState(false);
  const [handData, setHandData] = useState<HandData>({
    gesture: GestureType.NONE,
    x: 0.5,
    y: 0.5,
    z: 0,
    velocity: { x: 0, y: 0 },
    rawLandmarks: null
  });

  const prevHandY = useRef<number>(0.5);
  const lastToggleTime = useRef<number>(0);

  const handleHandData = useCallback((data: HandData) => {
    setHandData(data);

    // Toggle logic: Closed hand + rapid downward movement
    // MediaPipe Y is inverted (0 is top, 1 is bottom)
    const now = Date.now();
    const isRapidDown = (data.y - prevHandY.current) > 0.08;
    
    if (data.gesture === GestureType.CLOSED && isRapidDown && now - lastToggleTime.current > 1000) {
      setIsPowerOn(prev => !prev);
      lastToggleTime.current = now;
    }
    
    prevHandY.current = data.y;
  }, []);

  return (
    <div className="relative w-full h-screen bg-[#010102] text-white overflow-hidden select-none">
      {/* 3D Scene */}
      <Scene isPowerOn={isPowerOn} handData={handData} />

      {/* MediaPipe Processing Hidden/Overlay */}
      <HandTracker onHandData={handleHandData} />

      {/* HUD UI */}
      <UIOverlay isPowerOn={isPowerOn} handData={handData} />
    </div>
  );
};

export default App;
