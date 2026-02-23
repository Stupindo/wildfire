import React from 'react';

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

const SLIDERS: SliderConfig[] = [
  { label: 'Grid Width', name: 'width', min: 50, max: 400, step: 10, disabledWhenRunning: true },
  { label: 'Grid Height', name: 'height', min: 50, max: 400, step: 10, disabledWhenRunning: true },
  { label: 'Spawn Interval', name: 'spawnInterval', min: 10, max: 500, step: 10, unit: 'ms' },
  { label: 'Trees / Spawn', name: 'spawnCount', min: 1, max: 50, step: 1 },
  { label: 'Lightning Interval', name: 'lightningInterval', min: 50, max: 2000, step: 50, unit: 'ms' },
];

export const ControlPanel: React.FC<ControlPanelProps> = ({
  params,
  setParams,
  running,
  onToggle,
  onReset,
}) => {
  const handleSlider = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setParams((prev) => ({ ...prev, [name]: parseInt(value, 10) }));
  };

  const applyScenario = (scenarioParams: SimulationParams) => {
    setParams(scenarioParams);
    onReset();
  };

  return (
    <aside className="sidebar">
      {/* Header */}
      <div className="sidebar-header">
        <h2>Wildfire</h2>
        <p>Simulation Controls</p>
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

      {/* Sliders */}
      <div className="sidebar-section" style={{ flex: 1 }}>
        <p className="sidebar-section-title">Parameters</p>
        {SLIDERS.map((s) => (
          <div className="slider-row" key={s.name}>
            <div className="slider-label-row">
              <span className="slider-label">{s.label}</span>
              <span className="slider-value">
                {params[s.name]}
                {s.unit ? <span style={{ color: 'rgba(255,255,255,0.3)', fontSize: '0.7rem', marginLeft: '2px' }}>{s.unit}</span> : null}
              </span>
            </div>
            <input
              type="range"
              name={s.name}
              min={s.min}
              max={s.max}
              step={s.step}
              value={params[s.name]}
              onChange={handleSlider}
              disabled={running && s.disabledWhenRunning}
            />
          </div>
        ))}
      </div>

      {/* Action buttons */}
      <div className="control-buttons">
        <button
          className={running ? 'btn-pause' : 'btn-start'}
          onClick={onToggle}
        >
          {running ? '⏸ Pause' : '▶ Start'}
        </button>
        <button className="btn-reset" onClick={onReset} disabled={running}>
          ↺ Reset
        </button>
      </div>
    </aside>
  );
};
