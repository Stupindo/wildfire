import React, { useState, useEffect } from 'react';

export interface SimulationParams {
  width: number;
  height: number;
  spawnInterval: number;
  spawnCount: number;
  lightningInterval: number;
}

interface ControlPanelProps {
  params: SimulationParams;
  setParams: React.Dispatch<React.SetStateAction<SimulationParams>>;
  running: boolean;
  onToggle: () => void;
  onReset: () => void;
}

const SCENARIOS: {
  name: string;
  icon: string;
  params: SimulationParams;
}[] = [
  {
    name: 'Drought',
    icon: '🌵',
    params: { width: 200, height: 200, spawnInterval: 200, spawnCount: 2, lightningInterval: 100 },
  },
  {
    name: 'Rainforest',
    icon: '🌿',
    params: { width: 200, height: 200, spawnInterval: 30, spawnCount: 20, lightningInterval: 2000 },
  },
  {
    name: 'Chaos',
    icon: '🔥',
    params: { width: 200, height: 200, spawnInterval: 50, spawnCount: 10, lightningInterval: 80 },
  },
];

interface SliderConfig {
  label: string;
  name: keyof SimulationParams;
  min: number;
  max: number;
  step: number;
  unit?: string;
  disabledWhenRunning?: boolean;
}

const ADVANCED_SLIDERS: SliderConfig[] = [
  { label: 'Grid Width', name: 'width', min: 50, max: 400, step: 10, disabledWhenRunning: true },
  { label: 'Grid Height', name: 'height', min: 50, max: 400, step: 10, disabledWhenRunning: true },
  { label: 'Spawn Interval', name: 'spawnInterval', min: 10, max: 500, step: 10, unit: 'ms' },
  { label: 'Trees / Spawn', name: 'spawnCount', min: 1, max: 50, step: 1 },
  { label: 'Lightning Interval', name: 'lightningInterval', min: 50, max: 2000, step: 50, unit: 'ms' },
];

// ── Helpers ───────────────────────────────────────────────
const SPAWN_COUNT_FIXED = 5;

function treesPerSecToParams(tps: number): Partial<SimulationParams> {
  const spawnInterval = Math.max(10, Math.round((SPAWN_COUNT_FIXED * 1000) / tps));
  return { spawnCount: SPAWN_COUNT_FIXED, spawnInterval };
}

function lightningsPerSecToInterval(lps: number): number {
  return Math.max(50, Math.round(1000 / lps));
}

function paramsToTreesPerSec(p: SimulationParams): number {
  // treesPerSec = spawnCount * 1000 / spawnInterval
  return Math.round((p.spawnCount * 1000) / p.spawnInterval);
}

function paramsToLightningsPerSec(p: SimulationParams): number {
  return Math.round((1000 / p.lightningInterval) * 10) / 10;
}

// ── Component ─────────────────────────────────────────────
export const ControlPanel: React.FC<ControlPanelProps> = ({
  params,
  setParams,
  running,
  onToggle,
  onReset,
}) => {
  const [simpleMode, setSimpleMode] = useState(true);

  // Simple mode local state — initialised from current params
  const [gridSize, setGridSize] = useState(params.width);
  const [treesPerSec, setTreesPerSec] = useState(() => paramsToTreesPerSec(params));
  const [lightningsPerSec, setLightningsPerSec] = useState(() => paramsToLightningsPerSec(params));

  // Sync simple sliders → params whenever simple values change (in simple mode)
  useEffect(() => {
    if (!simpleMode) return;
    const derived = treesPerSecToParams(treesPerSec);
    setParams((prev) => ({
      ...prev,
      width: gridSize,
      height: gridSize,
      ...derived,
      lightningInterval: lightningsPerSecToInterval(lightningsPerSec),
    }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [simpleMode, gridSize, treesPerSec, lightningsPerSec]);

  // ── Handlers ──────────────────────────────────────────
  const handleAdvancedSlider = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setParams((prev) => ({ ...prev, [name]: parseInt(value, 10) }));
  };

  const applyScenario = (scenarioParams: SimulationParams) => {
    setParams(scenarioParams);
    // Sync simple state too
    setGridSize(scenarioParams.width);
    setTreesPerSec(paramsToTreesPerSec(scenarioParams));
    setLightningsPerSec(paramsToLightningsPerSec(scenarioParams));
    onReset();
  };

  const handleModeToggle = () => {
    setSimpleMode((m) => !m);
  };

  // ── Derived display values ────────────────────────────
  const lightningsDisplay =
    lightningsPerSec % 1 === 0 ? lightningsPerSec : lightningsPerSec.toFixed(1);

  return (
    <aside className="sidebar">
      {/* Header */}
      <div className="sidebar-header">
        <h2>Wildfire</h2>
        <p>Simulation Controls</p>
      </div>

      {/* Mode toggle */}
      <div className="sidebar-section mode-toggle-section">
        <div className="mode-toggle-row">
          <span className={`mode-label ${simpleMode ? 'mode-label--active' : ''}`}>Simple</span>
          <button
            className={`mode-switch ${simpleMode ? '' : 'mode-switch--on'}`}
            onClick={handleModeToggle}
            aria-label="Toggle simple/advanced mode"
          >
            <span className="mode-switch-thumb" />
          </button>
          <span className={`mode-label ${!simpleMode ? 'mode-label--active' : ''}`}>Advanced</span>
        </div>
      </div>

      {/* Scenarios */}
      <div className="sidebar-section">
        <p className="sidebar-section-title">Scenarios</p>
        <div className="scenario-grid">
          {SCENARIOS.map((s) => (
            <button
              key={s.name}
              className="scenario-btn"
              onClick={() => applyScenario(s.params)}
              disabled={running}
              title={s.name}
            >
              <span className="scenario-icon">{s.icon}</span>
              <span className="scenario-name">{s.name}</span>
            </button>
          ))}
        </div>
      </div>

      {/* ── Simple mode sliders ── */}
      {simpleMode && (
        <div className="sidebar-section" style={{ flex: 1 }}>
          <p className="sidebar-section-title">Parameters</p>

          {/* Grid Size */}
          <div className="slider-row">
            <div className="slider-label-row">
              <span className="slider-label">Grid Size</span>
              <span className="slider-value">{gridSize} <span style={{ color: 'rgba(255,255,255,0.3)', fontSize: '0.7rem' }}>px</span></span>
            </div>
            <input
              type="range"
              min={50} max={400} step={10}
              value={gridSize}
              onChange={(e) => setGridSize(parseInt(e.target.value, 10))}
              disabled={running}
            />
          </div>

          {/* Trees per second */}
          <div className="slider-row">
            <div className="slider-label-row">
              <span className="slider-label">Trees per Second</span>
              <span className="slider-value">{treesPerSec}<span style={{ color: 'rgba(255,255,255,0.3)', fontSize: '0.7rem' }}>/s</span></span>
            </div>
            <input
              type="range"
              min={1} max={200} step={1}
              value={treesPerSec}
              onChange={(e) => setTreesPerSec(parseInt(e.target.value, 10))}
            />
          </div>

          {/* Lightnings per second */}
          <div className="slider-row">
            <div className="slider-label-row">
              <span className="slider-label">Lightnings per Second</span>
              <span className="slider-value">{lightningsDisplay}<span style={{ color: 'rgba(255,255,255,0.3)', fontSize: '0.7rem' }}>/s</span></span>
            </div>
            <input
              type="range"
              min={1} max={20} step={1}
              value={Math.round(lightningsPerSec)}
              onChange={(e) => setLightningsPerSec(parseInt(e.target.value, 10))}
            />
          </div>
        </div>
      )}

      {/* ── Advanced mode sliders ── */}
      {!simpleMode && (
        <div className="sidebar-section" style={{ flex: 1 }}>
          <p className="sidebar-section-title">Parameters</p>
          {ADVANCED_SLIDERS.map((s) => (
            <div className="slider-row" key={s.name}>
              <div className="slider-label-row">
                <span className="slider-label">{s.label}</span>
                <span className="slider-value">
                  {params[s.name]}
                  {s.unit ? (
                    <span style={{ color: 'rgba(255,255,255,0.3)', fontSize: '0.7rem', marginLeft: '2px' }}>
                      {s.unit}
                    </span>
                  ) : null}
                </span>
              </div>
              <input
                type="range"
                name={s.name}
                min={s.min}
                max={s.max}
                step={s.step}
                value={params[s.name]}
                onChange={handleAdvancedSlider}
                disabled={running && s.disabledWhenRunning}
              />
            </div>
          ))}
        </div>
      )}

      {/* Action buttons */}
      <div className="control-buttons">
        <button className={running ? 'btn-pause' : 'btn-start'} onClick={onToggle}>
          {running ? '⏸ Pause' : '▶ Start'}
        </button>
        <button className="btn-reset" onClick={onReset} disabled={running}>
          ↺ Reset
        </button>
      </div>
    </aside>
  );
};
