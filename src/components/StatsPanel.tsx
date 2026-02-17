import React from 'react';

interface StatsPanelProps {
  treeCount: number;
  burnedInLast10s: number;
  totalGrown: number;
  totalBurned: number;
}

export const StatsPanel: React.FC<StatsPanelProps> = ({ 
  treeCount, 
  burnedInLast10s,
  totalGrown,
  totalBurned
}) => {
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
      fontSize: '0.9em',
      justifyContent: 'space-between'
    }}>
      <div style={{ display: 'flex', gap: '20px' }}>
        <div>
          <span style={{ color: '#888' }}>Live Trees:</span>
          <br />
          <strong style={{ fontSize: '1.2em', color: '#4caf50' }}>{treeCount.toLocaleString()}</strong>
        </div>
        
        <div>
          <span style={{ color: '#888' }}>Burned (10s):</span>
          <br />
          <strong style={{ fontSize: '1.2em', color: '#ff5722' }}>{burnedInLast10s.toLocaleString()}</strong>
        </div>
      </div>

      <div style={{ display: 'flex', gap: '20px', borderLeft: '1px solid #444', paddingLeft: '20px' }}>
         <div>
          <span style={{ color: '#888' }}>Total Grown:</span>
          <br />
          <strong style={{ fontSize: '1.2em', color: '#81c784' }}>{totalGrown.toLocaleString()}</strong>
        </div>
         <div>
          <span style={{ color: '#888' }}>Total Burned:</span>
          <br />
          <strong style={{ fontSize: '1.2em', color: '#ff8a65' }}>{totalBurned.toLocaleString()}</strong>
        </div>
      </div>
    </div>
  );
};
