import { useState, useRef, useEffect, useCallback } from 'react';
import './App.css';
import { Forest } from './simulation/Forest';
import { Renderer } from './simulation/Renderer';
import { ControlPanel, type SimulationParams } from './components/ControlPanel';
import { SimulationView } from './components/SimulationView';
import { StatsPanel } from './components/StatsPanel';
import { StatsGraph, type GraphDataPoint } from './components/StatsGraph';

function App() {
  const [params, setParams] = useState<SimulationParams>({
    width: 200,
    height: 200,
    spawnInterval: 100,
    spawnCount: 5,
    lightningInterval: 300,
  });

  const [running, setRunning] = useState(false);

  const [stats, setStats] = useState({
    treeCount: 0,
    burnedInLast10s: 0,
  });

  const [graphData, setGraphData] = useState<GraphDataPoint[]>([]);

  const lastStatsUpdateRef = useRef<number>(0);
  const lastGraphUpdateRef = useRef<number>(0);
  const requestRef = useRef<number | undefined>(undefined);
  const lastTimeRef = useRef<number>(0);

  const forestRef = useRef<Forest>(new Forest(params.width, params.height));
  const rendererRef = useRef<Renderer | null>(null);
  const burnHistoryRef = useRef<{ time: number; totalBurned: number }[]>([]);
  const paramsRef = useRef(params);

  useEffect(() => {
    paramsRef.current = params;
  }, [params]);

  const timers = useRef({ spawn: 0, lightning: 0 });

  // Handle grid resize when params change and sim is stopped
  useEffect(() => {
    if (!running) {
      forestRef.current.resize(params.width, params.height);
      if (rendererRef.current) {
        rendererRef.current.resize(params.width, params.height);
        rendererRef.current.draw(forestRef.current);
      }
      setStats({ treeCount: 0, burnedInLast10s: 0 });
      setGraphData([]);
      burnHistoryRef.current = [];
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params.width, params.height]);

  const animate = useCallback((time: number) => {
    if (!lastTimeRef.current) lastTimeRef.current = time;
    const dt = time - lastTimeRef.current;
    lastTimeRef.current = time;

    const forest = forestRef.current;
    const { spawnInterval, spawnCount, lightningInterval } = paramsRef.current;

    timers.current.spawn += dt;
    timers.current.lightning += dt;

    if (timers.current.spawn > 1000) timers.current.spawn = 1000;
    if (timers.current.lightning > 1000) timers.current.lightning = 1000;

    // Spawn trees
    if (spawnInterval > 0 && timers.current.spawn >= spawnInterval) {
      const steps = Math.floor(timers.current.spawn / spawnInterval);
      forest.spawnTrees(spawnCount * steps);
      timers.current.spawn %= spawnInterval;
    }

    // Lightning
    if (lightningInterval > 0 && timers.current.lightning >= lightningInterval) {
      const steps = Math.floor(timers.current.lightning / lightningInterval);
      for (let i = 0; i < steps; i++) forest.strikeLightning();
      timers.current.lightning %= lightningInterval;
    }

    // Fire spread
    forest.tick();

    // Render
    if (rendererRef.current) {
      rendererRef.current.draw(forest);
    }

    // Stats tracking
    const now = performance.now();
    const history = burnHistoryRef.current;
    history.push({ time: now, totalBurned: forest.burnedCount });
    while (history.length > 0 && now - history[0].time > 10000) {
      history.shift();
    }
    const oldest = history.length > 0 ? history[0].totalBurned : forest.burnedCount;
    const burnedDelta = forest.burnedCount - oldest;

    // Update HUD every 100ms
    if (now - lastStatsUpdateRef.current > 100) {
      setStats({ treeCount: forest.treeCount, burnedInLast10s: burnedDelta });
      lastStatsUpdateRef.current = now;
    }

    // Update graph every 2s
    if (now - lastGraphUpdateRef.current > 2000) {
      setGraphData((prev) => [
        ...prev,
        { time: now, treeCount: forest.treeCount, burnedLast10s: burnedDelta },
      ]);
      lastGraphUpdateRef.current = now;
    }

    requestRef.current = requestAnimationFrame(animate);
  }, []);

  useEffect(() => {
    if (running) {
      lastTimeRef.current = 0;
      timers.current.spawn = 0;
      timers.current.lightning = 0;
      burnHistoryRef.current = [];
      lastGraphUpdateRef.current = performance.now();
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
    setStats({ treeCount: 0, burnedInLast10s: 0 });
    setGraphData([]);
    burnHistoryRef.current = [];
  };

  return (
    <div className="app-shell">
      {/* Hero canvas fills the viewport */}
      <SimulationView onMount={handleCanvasMount} />

      {/* HUD overlaid on top of canvas */}
      <StatsPanel treeCount={stats.treeCount} burnedInLast10s={stats.burnedInLast10s} />

      {/* Title badge centered at top */}
      <div className="title-badge">🔥 Wildfire Simulation</div>

      {/* Floating glassmorphism sidebar on the right */}
      <ControlPanel
        params={params}
        setParams={setParams}
        running={running}
        onToggle={() => setRunning((r) => !r)}
        onReset={handleReset}
      />

      {/* Collapsible graph drawer at the bottom */}
      <StatsGraph data={graphData} />
    </div>
  );
}

export default App;
