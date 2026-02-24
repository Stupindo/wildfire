import React, { useState } from 'react';

export interface GraphDataPoint {
  time: number;
  treeCount: number;
  burnedLast10s: number;
}

interface StatsGraphProps {
  data: GraphDataPoint[];
}

const GRAPH_W = 800;
const GRAPH_H = 140;
const PADDING = 24;

function buildPolyline(
  data: GraphDataPoint[],
  getValue: (d: GraphDataPoint) => number,
  maxVal: number,
): string {
  if (data.length < 2) return '';
  const gW = GRAPH_W - PADDING * 2;
  const gH = GRAPH_H - PADDING * 2;
  const xStep = gW / (data.length - 1);
  return data
    .map((d, i) => {
      const x = PADDING + i * xStep;
      const y = GRAPH_H - PADDING - (getValue(d) / maxVal) * gH;
      return `${x},${y}`;
    })
    .join(' ');
}

export const StatsGraph: React.FC<StatsGraphProps> = ({ data }) => {
  const [open, setOpen] = useState(false);

  const maxTrees = Math.max(...data.map((d) => d.treeCount), 100);
  const maxBurn = Math.max(...data.map((d) => d.burnedLast10s), 10);

  const treePoints = buildPolyline(data, (d) => d.treeCount, maxTrees);
  const burnPoints = buildPolyline(data, (d) => d.burnedLast10s, maxBurn);

  return (
    <div className="graph-drawer">
      {/* Toggle strip */}
      <button className="graph-drawer-toggle" onClick={() => setOpen((o) => !o)}>
        <span className="toggle-left">
          <span style={{ fontSize: '1rem' }}>📈</span>
          <span>Live Graph</span>
          {data.length > 1 && (
            <span style={{ color: 'rgba(255,255,255,0.25)', fontWeight: 400, textTransform: 'none', marginLeft: 4 }}>
              {data.length} pts
            </span>
          )}
        </span>
        <span style={{ fontSize: '0.75rem', transition: 'transform 0.25s', display: 'inline-block', transform: open ? 'rotate(180deg)' : 'rotate(0deg)' }}>
          ▲
        </span>
      </button>

      {/* Drawer body */}
      <div className={`graph-drawer-content ${open ? 'open' : 'closed'}`}>
        {data.length < 2 ? (
          <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'rgba(255,255,255,0.25)', fontSize: '0.8rem' }}>
            Waiting for data… (updates every 2s)
          </div>
        ) : (
          <div style={{ overflowX: 'auto', width: '100%', flex: 1, minHeight: 0 }}>
            <svg
              viewBox={`0 0 ${GRAPH_W} ${GRAPH_H}`}
              preserveAspectRatio="none"
              style={{ width: '100%', height: '100%', display: 'block' }}
            >
              {/* Grid lines */}
              {[0.25, 0.5, 0.75, 1].map((t) => {
                const y = PADDING + (1 - t) * (GRAPH_H - PADDING * 2);
                return (
                  <line
                    key={t}
                    x1={PADDING} y1={y}
                    x2={GRAPH_W - PADDING} y2={y}
                    stroke="rgba(255,255,255,0.06)"
                    strokeWidth="1"
                  />
                );
              })}
              {/* Axes */}
              <line x1={PADDING} y1={GRAPH_H - PADDING} x2={GRAPH_W - PADDING} y2={GRAPH_H - PADDING} stroke="rgba(255,255,255,0.1)" strokeWidth="1" />
              <line x1={PADDING} y1={PADDING} x2={PADDING} y2={GRAPH_H - PADDING} stroke="rgba(255,255,255,0.1)" strokeWidth="1" />

              {/* Tree line — emerald */}
              <polyline
                points={treePoints}
                fill="none"
                stroke="#10b981"
                strokeWidth="1.5"
                strokeLinejoin="round"
                strokeLinecap="round"
              />
              {/* Burn line — orange */}
              <polyline
                points={burnPoints}
                fill="none"
                stroke="#ff6a00"
                strokeWidth="1.5"
                strokeLinejoin="round"
                strokeLinecap="round"
              />
            </svg>
          </div>
        )}

        {/* Legend */}
        <div style={{ display: 'flex', gap: 20, justifyContent: 'flex-end', fontSize: '0.7rem', color: 'rgba(255,255,255,0.4)', paddingTop: 4 }}>
          <span style={{ color: '#10b981' }}>● Live Trees (max {maxTrees.toLocaleString()})</span>
          <span style={{ color: '#ff6a00' }}>● Burn / 10s (max {maxBurn.toLocaleString()})</span>
        </div>
      </div>
    </div>
  );
};
