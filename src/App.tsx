import { useState, useRef, useEffect, useCallback } from 'react';
import './App.css';
import { Forest } from './simulation/Forest';
import { Renderer } from './simulation/Renderer';
import { ControlPanel, type SimulationParams } from './components/ControlPanel';
import { SimulationView } from './components/SimulationView';

function App() {
  const [params, setParams] = useState<SimulationParams>({
    width: 200,
    height: 200,
    spawnInterval: 100, // ms
    spawnCount: 5,
    lightningInterval: 300, // ms
  });

  const [running, setRunning] = useState(false);
  const requestRef = useRef<number>();
  const lastTimeRef = useRef<number>(0);
  
  // Refs for engine
  const forestRef = useRef<Forest>(new Forest(params.width, params.height));
  const rendererRef = useRef<Renderer | null>(null);

  // Keep latest params in a ref to access them in the loop without finding stale closures
  const paramsRef = useRef(params);
  useEffect(() => {
    paramsRef.current = params;
  }, [params]);

  // Accumulators
  const timers = useRef({
    spawn: 0,
    lightning: 0,
  });

  // Handle Resize
  useEffect(() => {
    if (!running) {
      forestRef.current.resize(params.width, params.height);
      if (rendererRef.current) {
        rendererRef.current.resize(params.width, params.height);
        rendererRef.current.draw(forestRef.current);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params.width, params.height]);

  const animate = useCallback((time: number) => {
    if (!lastTimeRef.current) lastTimeRef.current = time;
    const dt = time - lastTimeRef.current;
    lastTimeRef.current = time;

    const forest = forestRef.current;
    // Use paramsRef to get the latest values inside the callback!
    const { spawnInterval, spawnCount, lightningInterval } = paramsRef.current;

    timers.current.spawn += dt;
    timers.current.lightning += dt;

    if (timers.current.spawn > 1000) timers.current.spawn = 1000;
    if (timers.current.lightning > 1000) timers.current.lightning = 1000;

    // 1. Spawning
    if (spawnInterval > 0 && timers.current.spawn >= spawnInterval) {
       const steps = Math.floor(timers.current.spawn / spawnInterval);
       forest.spawnTrees(spawnCount * steps);
       timers.current.spawn %= spawnInterval;
    }

    // 2. Lightning
    if (lightningInterval > 0 && timers.current.lightning >= lightningInterval) {
       const steps = Math.floor(timers.current.lightning / lightningInterval);
       for(let i=0; i<steps; i++) forest.strikeLightning();
       timers.current.lightning %= lightningInterval;
    }

    // 3. Fire Spread
    forest.tick();

    // 4. Render
    if (rendererRef.current) {
      rendererRef.current.draw(forest);
    }

    requestRef.current = requestAnimationFrame(animate);
  }, []); // No dependencies, simulation logic depends on refs

  useEffect(() => {
    if (running) {
      lastTimeRef.current = 0;
      timers.current.spawn = 0;
      timers.current.lightning = 0;
      requestRef.current = requestAnimationFrame(animate);
    } else {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    }
    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, [running, animate]);

  const handleCanvasMount = (canvas: HTMLCanvasElement) => {
    rendererRef.current = new Renderer(canvas);
    rendererRef.current.draw(forestRef.current);
  };

  const handleReset = () => {
    setRunning(false);
    forestRef.current.resize(params.width, params.height);
    if (rendererRef.current) {
       rendererRef.current.draw(forestRef.current);
    }
  };

  return (
    <div className="sim-container">
      <h1>Wildfire Simulation</h1>
      
      <div style={{ display: 'flex', gap: '20px', alignItems: 'flex-start', flexWrap: 'wrap', justifyContent: 'center', width: '100%' }}>
        <ControlPanel
          params={params}
          setParams={setParams}
          running={running}
          onToggle={() => setRunning(!running)}
          onReset={handleReset}
        />
        
        <div style={{ flex: 1, minWidth: '300px', display: 'flex', justifyContent: 'center' }}>
            <SimulationView onMount={handleCanvasMount} />
        </div>
      </div>
    </div>
  );
}

export default App;
