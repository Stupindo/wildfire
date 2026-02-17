import React from 'react';

export interface GraphDataPoint {
  time: number; // timestamp
  treeCount: number;
  burnedLast10s: number;
}

interface StatsGraphProps {
  data: GraphDataPoint[];
  width?: number;
  height?: number;
}

export const StatsGraph: React.FC<StatsGraphProps> = ({ data, width = 600, height = 200 }) => {
  if (data.length < 2) {
    return (
      <div style={{ width, height, background: '#222', border: '1px solid #444', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#666' }}>
        Waiting for data... (Updates every 2s)
      </div>
    );
  }

  // padding
  const p = 20;
  const graphW = width - p * 2;
  const graphH = height - p * 2;

  // Scales
  const maxTrees = Math.max(...data.map(d => d.treeCount), 100);
  const maxBurn = Math.max(...data.map(d => d.burnedLast10s), 10);
  
  // X scale: index based (equal spacing)
  const xStep = graphW / (data.length - 1);

  // Points for Tree Counter (Green) uses Left Axis (maxTrees)
  const treePoints = data.map((d, i) => {
    const x = p + i * xStep;
    const y = height - p - (d.treeCount / maxTrees) * graphH;
    return `${x},${y}`;
  }).join(' ');

  // Points for Burn Rate (Red) uses Right Axis (maxBurn) mechanism or same? 
  // Probably better to use same scale or normalize? 
  // User asked for "two lines". If trees are 10,000 and burn is 50, burn line will be flat on bottom.
  // Let's use two Y axes conceptually, or just normalize them to the height for visualization but show values on hover?
  // Use two separate normalized lines for now to fill the graph space.
  const burnPoints = data.map((d, i) => {
    const x = p + i * xStep;
    const y = height - p - (d.burnedLast10s / maxBurn) * graphH;
    return `${x},${y}`;
  }).join(' ');

  return (
    <div style={{ marginTop: '20px', background: '#222', border: '1px solid #444', borderRadius: '8px', padding: '10px' }}>
      <h3 style={{ margin: '0 0 10px 0', fontSize: '1em', color: '#ccc' }}>Live Trees (Green) vs Burn Rate (Red)</h3>
      <svg width={width} height={height}>
        {/* Background grid */}
        <line x1={p} y1={height - p} x2={width - p} y2={height - p} stroke="#444" strokeWidth="1" />
        <line x1={p} y1={p} x2={p} y2={height - p} stroke="#444" strokeWidth="1" />

        {/* Tree Line (Green) */}
        <polyline points={treePoints} fill="none" stroke="#4caf50" strokeWidth="2" />

        {/* Burn Line (Red) */}
        <polyline points={burnPoints} fill="none" stroke="#ff5722" strokeWidth="2" />
      </svg>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8em', color: '#888', marginTop: '5px' }}>
        <span>Start</span>
        <span>Current (Max Trees: {maxTrees.toLocaleString()}, Max Burn: {maxBurn.toLocaleString()})</span>
      </div>
    </div>
  );
};
