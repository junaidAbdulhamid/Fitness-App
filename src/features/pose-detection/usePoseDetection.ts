import { useEffect, useRef, useState } from 'react';
import { PoseFrame } from './types';
import { generateSquatFrame } from './squatSimulation';

// Pose detection always runs (even before set starts) so the skeleton is always visible.
// In production this would be driven by a VisionCamera frame processor.
export function usePoseDetection(isActive: boolean): PoseFrame | null {
  const [frame, setFrame] = useState<PoseFrame | null>(null);
  const startRef = useRef<number>(Date.now());
  const rafRef = useRef<ReturnType<typeof requestAnimationFrame> | null>(null);

  useEffect(() => {
    if (!isActive) {
      setFrame(null);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      return;
    }

    startRef.current = Date.now();

    const tick = () => {
      setFrame(generateSquatFrame(Date.now() - startRef.current));
      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [isActive]);

  return frame;
}
