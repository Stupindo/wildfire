import React from 'react';

export interface SimulationParams {
  width: number;
  height: number;
  spawnInterval: number; // t
  spawnCount: number; // N
  lightningInterval: number; // z
}

interface ControlPanelProps {
  params: SimulationParams;
  setParams: React.Dispatch<React.SetStateAction<SimulationParams>>;
  running: boolean;
  onToggle: () => void;
  onReset: () => void;
}

export const ControlPanel: React.FC<ControlPanelProps> = ({
  params,
  setParams,
  running,
  onToggle,
  onReset,
}) => {
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setParams((prev) => ({
      ...prev,
      [name]: parseInt(value, 10) || 0,
    }));
  };

  return (
    <div className="control-panel" style={{ display: 'grid', gridTemplateColumns: 'auto auto', gap: '10px', textAlign: 'left', background: '#333', padding: '1rem', borderRadius: '8px' }}>
      <label>Width (X):</label>
      <input
        type="number"
        name="width"
        value={params.width}
        onChange={handleChange}
        disabled={running}
      />

      <label>Height (Y):</label>
      <input
        type="number"
        name="height"
        value={params.height}
        onChange={handleChange}
        disabled={running}
      />

      <label>Spawn Interval (ms):</label>
      <input
        type="number"
        name="spawnInterval"
        value={params.spawnInterval}
        onChange={handleChange}
      />

      <label>Trees per Spawn (N):</label>
      <input
        type="number"
        name="spawnCount"
        value={params.spawnCount}
        onChange={handleChange}
      />

      <label>Lightning Interval (ms):</label>
      <input
        type="number"
        name="lightningInterval"
        value={params.lightningInterval}
        onChange={handleChange}
      />

      <div style={{ gridColumn: '1 / span 2', paddingTop: '10px', display: 'flex', gap: '10px' }}>
        <button onClick={onToggle} style={{ flex: 1, backgroundColor: running ? '#d32f2f' : '#388e3c' }}>
          {running ? 'Pause' : 'Start'}
        </button>
        <button onClick={onReset} style={{ flex: 1 }} disabled={running}>
          Reset
        </button>
      </div>
    </div>
  );
};
