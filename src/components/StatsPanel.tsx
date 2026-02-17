import React from 'react';

interface StatsPanelProps {
  treeCount: number;
  burnedInLast10s: number;
}

export const StatsPanel: React.FC<StatsPanelProps> = ({ treeCount, burnedInLast10s }) => {
  return (
    <div className="stats-panel" style={{ 
      gridColumn: '1 / -1', 
      textAlign: 'left', 
      background: '#222', 
      padding: '10px', 
      borderRadius: '8px',
      display: 'flex',
      gap: '20px',
      marginTop: '10px',
      border: '1px solid #444',
      fontSize: '0.9em'
    }}>
      <div>
        <span style={{ color: '#888' }}>Live Trees:</span>
        <br />
        <strong style={{ fontSize: '1.2em', color: '#4caf50' }}>{treeCount.toLocaleString()}</strong>
      </div>
      
      <div>
        <span style={{ color: '#888' }}>Burned (Last 10s):</span>
        <br />
        <strong style={{ fontSize: '1.2em', color: '#ff5722' }}>{burnedInLast10s.toLocaleString()}</strong>
      </div>
    </div>
  );
};
