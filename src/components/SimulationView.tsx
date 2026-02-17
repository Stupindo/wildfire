import React, { useRef, useEffect } from 'react';

interface SimulationViewProps {
  onMount: (canvas: HTMLCanvasElement) => void;
}

export const SimulationView: React.FC<SimulationViewProps> = ({ onMount }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (canvasRef.current) {
      onMount(canvasRef.current);
    }
  }, [onMount]);

  return <canvas ref={canvasRef} style={{ border: '1px solid #666', imageRendering: 'pixelated' }} />;
};
