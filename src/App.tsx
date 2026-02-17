import { useState, useRef, useEffect, useCallback } from 'react';
import './App.css';
import { Forest } from './simulation/Forest';
import { Renderer } from './simulation/Renderer';
// ... imports ...
// ... imports
import { ControlPanel, type SimulationParams } from './components/ControlPanel';
import { SimulationView } from './components/SimulationView';
import { StatsPanel } from './components/StatsPanel';
import { StatsGraph, type GraphDataPoint } from './components/StatsGraph';

function App() {
  // ... existing state
  const [params, setParams] = useState<SimulationParams>({
    width: 200,
    height: 200,
    spawnInterval: 100, // ms
    spawnCount: 5,
    lightningInterval: 300, // ms
  });

  const [running, setRunning] = useState(false);
  
  const [stats, setStats] = useState({ 
    treeCount: 0, 
    burnedInLast10s: 0,
    totalGrown: 0,
    totalBurned: 0
  });
  
  // Graph Data State
  const [graphData, setGraphData] = useState<GraphDataPoint[]>([]);
  
  const lastStatsUpdateRef = useRef<number>(0);
  const lastGraphUpdateRef = useRef<number>(0);

  const requestRef = useRef<number | undefined>(undefined);
  const lastTimeRef = useRef<number>(0);
  
  // Refs for engine
  const forestRef = useRef<Forest>(new Forest(params.width, params.height));
  const rendererRef = useRef<Renderer | null>(null);

  // Stats History Buffer: [timestamp, totalBurnedCount]
  const burnHistoryRef = useRef<{ time: number; totalBurned: number }[]>([]);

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
      setStats({ treeCount: 0, burnedInLast10s: 0, totalGrown: 0, totalBurned: 0 });
      setGraphData([]); // Reset graph on resize/stop
      burnHistoryRef.current = [];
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

    // 5. Update Stats Logic
    const now = performance.now();
    const history = burnHistoryRef.current;
    
    // Add current snapshot
    history.push({ time: now, totalBurned: forest.burnedCount });

    // Remove old snapshots (> 10 seconds ago)
    while (history.length > 0 && now - history[0].time > 10000) {
        history.shift();
    }

    const oldest = history.length > 0 ? history[0].totalBurned : forest.burnedCount;
    const burnedDelta = forest.burnedCount - oldest;

    // Update UI Panel every 100ms
    if (now - lastStatsUpdateRef.current > 100) {
        setStats({
            treeCount: forest.treeCount,
            burnedInLast10s: burnedDelta,
            totalGrown: forest.totalGrown,
            totalBurned: forest.burnedCount
        });
        lastStatsUpdateRef.current = now;
    }

    // Update Graph every 2,000ms (2s)
    if (now - lastGraphUpdateRef.current > 2000) {
        setGraphData(prev => [
            ...prev, 
            { 
                time: now, 
                treeCount: forest.treeCount, 
                burnedLast10s: burnedDelta 
            }
        ]);
        lastGraphUpdateRef.current = now;
    }

    requestRef.current = requestAnimationFrame(animate);
  }, []); // No dependencies, simulation logic depends on refs

  useEffect(() => {
    if (running) {
      lastTimeRef.current = 0;
      timers.current.spawn = 0;
      timers.current.lightning = 0;
      burnHistoryRef.current = [];
      lastGraphUpdateRef.current = performance.now(); 
      // Add initial point?
      setGraphData([{ time: performance.now(), treeCount: 0, burnedLast10s: 0 }]);
      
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
    setStats({ treeCount: 0, burnedInLast10s: 0, totalGrown: 0, totalBurned: 0 });
    setGraphData([]);
    burnHistoryRef.current = [];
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
        
        <div style={{ flex: 1, minWidth: '300px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <div style={{ display: 'flex', justifyContent: 'center' }}>
                <SimulationView onMount={handleCanvasMount} />
            </div>
            <StatsPanel 
                treeCount={stats.treeCount} 
                burnedInLast10s={stats.burnedInLast10s} 
                totalGrown={stats.totalGrown}
                totalBurned={stats.totalBurned}
            />
            <StatsGraph data={graphData} />
        </div>
      </div>
    </div>
  );
}

export default App;
