import React from 'react';

interface StatsPanelProps {
  treeCount: number;
  burnedInLast10s: number;
}

export const StatsPanel: React.FC<StatsPanelProps> = ({ treeCount, burnedInLast10s }) => {
  return (
    <div className="hud-overlay">
      <div className="hud-stat">
        <div className="hud-label">Live Trees</div>
        <div className="hud-value trees">{treeCount.toLocaleString()}</div>
      </div>
      <div className="hud-stat">
        <div className="hud-label">Burn Rate / 10s</div>
        <div className="hud-value fire">{burnedInLast10s.toLocaleString()}</div>
      </div>
    </div>
  );
};
