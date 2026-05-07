import React, { useState, useEffect, useRef, useMemo } from 'react';
import { AreaChart, Area, LineChart, Line, XAxis, YAxis, ReferenceLine, Tooltip, ResponsiveContainer } from 'recharts';
import { cn } from '../lib/utils';

// Status colors exactly matching reference image
const STATUS = {
  OPEN:     { color: '#22c55e', glow: 'rgba(34,197,94,0.5)',   label: 'OPEN',     ring: '#22c55e' },
  BUSY:     { color: '#facc15', glow: 'rgba(250,204,21,0.5)',   label: 'BUSY',     ring: '#facc15' },
  CROWDED:  { color: '#f97316', glow: 'rgba(249,115,22,0.55)',  label: 'CROWDED',  ring: '#f97316' },
  CRITICAL: { color: '#ef4444', glow: 'rgba(239,68,68,0.6)',    label: 'CRITICAL', ring: '#ef4444' },
};

// Gate positions on the perimeter circle (angle in degrees, 0 = top)
const GATE_ANGLES = {
  A: -90,   // top center
  B: -30,   // top right
  C:  30,   // bottom right
  D:  90,   // bottom center
  E: 150,   // bottom left
  F: 210,   // top left (= -150)
};

function degToRad(deg) { return deg * (Math.PI / 180); }

// Build crowd forecast data for the chart
function buildForecast(gates) {
  const pts = [];
  // Past 9 points (T-9 to T-1)
  for (let i = 9; i >= 1; i--) {
    const row = { t: `T-${i}` };
    gates.forEach(g => {
      row[g.id] = Math.max(0, Math.min(100, g.crowd + (Math.random() - 0.5) * 20 + (9 - i) * (g.trend === 'up' ? -1.5 : g.trend === 'down' ? 1.5 : 0)));
    });
    pts.push(row);
  }
  // Now
  const nowRow = { t: 'Now' };
  gates.forEach(g => { nowRow[g.id] = g.crowd; });
  pts.push(nowRow);
  // Future 4 points (+1 to +4)
  for (let i = 1; i <= 4; i++) {
    const row = { t: `+${i}` };
    gates.forEach(g => {
      const last = pts[pts.length - 1][g.id];
      row[g.id] = Math.max(0, Math.min(100, last + (g.trend === 'up' ? 3 : g.trend === 'down' ? -3 : 0) + (Math.random() - 0.5) * 6));
    });
    pts.push(row);
  }
  return pts;
}

const GATE_LINE_COLORS = { A: '#22c55e', B: '#3b82f6', C: '#f97316', D: '#facc15', E: '#a78bfa', F: '#ec4899' };

export default function StadiumMap({ gates, onGateClick, isEmergency }) {
  const [forecast] = useState(() => buildForecast(gates));
  const svgSize = 280; // px — square SVG viewport
  const cx = svgSize / 2;
  const cy = svgSize / 2;
  const stadiumR = svgSize * 0.43;   // outer ring radius
  const outfieldR = svgSize * 0.31;  // outfield circle
  const pitchW = svgSize * 0.095;
  const pitchH = svgSize * 0.19;
  const gateR = stadiumR + svgSize * 0.09; // gates sit outside the stadium ring

  // Predict worst gate
  const peakGate = useMemo(() => {
    if (!gates.length) return null;
    const sorted = [...gates].sort((a, b) => b.crowd - a.crowd);
    const g = sorted[0];
    const minsToWorst = Math.round(5 + Math.random() * 20);
    return { id: g.id, crowd: Math.min(100, g.crowd + Math.floor(Math.random() * 10 + 5)), mins: minsToWorst };
  }, [gates]);

  return (
    <div className="flex flex-col gap-0 bg-bg-primary">
      {/* ── VENUE MAP ───────────────────────────────────────── */}
      <div className="px-4 pt-4 pb-2">
        <p className="text-xs font-bold text-text-muted uppercase tracking-wider mb-3">Venue Map</p>

        <div className="flex justify-center">
          <svg
            viewBox={`0 0 ${svgSize} ${svgSize}`}
            width="100%"
            style={{ maxWidth: 320, display: 'block' }}
          >
            <defs>
              {/* Pitch gradient */}
              <radialGradient id="pitchGrad" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#2d5a1b" />
                <stop offset="100%" stopColor="#1a3a0e" />
              </radialGradient>
              {/* Outfield gradient */}
              <radialGradient id="outfieldGrad" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#1a3320" />
                <stop offset="100%" stopColor="#0e1f14" />
              </radialGradient>
              {/* Stadium gradient */}
              <radialGradient id="stadiumGrad" cx="50%" cy="50%" r="50%">
                <stop offset="60%" stopColor="#0f1623" />
                <stop offset="100%" stopColor="#080c12" />
              </radialGradient>
              {/* Gate glow filters */}
              {gates.map(g => (
                <filter key={g.id} id={`glow-${g.id}`} x="-50%" y="-50%" width="200%" height="200%">
                  <feGaussianBlur in="SourceGraphic" stdDeviation="3" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              ))}
            </defs>

            {/* Stadium fill */}
            <circle cx={cx} cy={cy} r={stadiumR} fill="url(#stadiumGrad)" />

            {/* Stadium outer ring */}
            <circle cx={cx} cy={cy} r={stadiumR} fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth={1.5} />

            {/* Outfield */}
            <circle cx={cx} cy={cy} r={outfieldR} fill="url(#outfieldGrad)" stroke="rgba(255,255,255,0.07)" strokeWidth={1} />

            {/* Cricket pitch (rectangle rotated 0°) */}
            <rect
              x={cx - pitchW / 2}
              y={cy - pitchH / 2}
              width={pitchW}
              height={pitchH}
              rx={2}
              fill="#8B6914"
              opacity={0.85}
            />
            {/* Crease lines */}
            <line x1={cx - pitchW / 2} y1={cy - pitchH * 0.3} x2={cx + pitchW / 2} y2={cy - pitchH * 0.3} stroke="white" strokeWidth={0.7} opacity={0.5} />
            <line x1={cx - pitchW / 2} y1={cy + pitchH * 0.3} x2={cx + pitchW / 2} y2={cy + pitchH * 0.3} stroke="white" strokeWidth={0.7} opacity={0.5} />

            {/* Gate markers positioned around the perimeter */}
            {gates.map(gate => {
              const angleDeg = GATE_ANGLES[gate.id] ?? 0;
              const rad = degToRad(angleDeg);
              const gx = cx + gateR * Math.cos(rad);
              const gy = cy + gateR * Math.sin(rad);
              const st = STATUS[gate.status] ?? STATUS.OPEN;

              // Label offset — push label outward from circle center
              const labelDist = 18;
              const lx = cx + (gateR + labelDist) * Math.cos(rad);
              const ly = cy + (gateR + labelDist) * Math.sin(rad);

              const isEmgRecommended = isEmergency && (gate.id === 'A' || gate.id === 'D');
              const isEmgBlocked = isEmergency && !isEmgRecommended;

              return (
                <g
                  key={gate.id}
                  onClick={() => onGateClick && onGateClick(gate)}
                  style={{ cursor: 'pointer' }}
                  opacity={isEmgBlocked ? 0.4 : 1}
                >
                  {/* Outer glow ring (pulsing for critical) */}
                  <circle
                    cx={gx} cy={gy} r={14}
                    fill="none"
                    stroke={st.color}
                    strokeWidth={gate.status === 'CRITICAL' ? 2.5 : 1.5}
                    opacity={gate.status === 'CRITICAL' ? 0.8 : 0.45}
                  >
                    {gate.status === 'CRITICAL' && (
                      <animate attributeName="opacity" values="0.8;0.2;0.8" dur="1.2s" repeatCount="indefinite" />
                    )}
                  </circle>

                  {/* Filled circle */}
                  <circle
                    cx={gx} cy={gy} r={11}
                    fill={st.color}
                    filter={`url(#glow-${gate.id})`}
                    opacity={0.9}
                  />

                  {/* Gate letter */}
                  <text
                    x={gx} y={gy + 0.5}
                    textAnchor="middle"
                    dominantBaseline="central"
                    fontSize={9}
                    fontWeight="900"
                    fill="rgba(0,0,0,0.85)"
                    fontFamily="system-ui, sans-serif"
                  >
                    {gate.id}
                  </text>

                  {/* Label "Gate X" outside ring */}
                  <text
                    x={lx} y={ly}
                    textAnchor="middle"
                    dominantBaseline="central"
                    fontSize={7.5}
                    fontWeight="600"
                    fill="rgba(255,255,255,0.8)"
                    fontFamily="system-ui, sans-serif"
                  >
                    Gate {gate.id}
                  </text>
                </g>
              );
            })}

            {/* Center SVNS text */}
            <text x={cx} y={cy - 4} textAnchor="middle" fontSize={6.5} fontWeight="700" fill="rgba(255,255,255,0.35)" fontFamily="system-ui, sans-serif" letterSpacing="1">SVNS STADIUM</text>
            <text x={cx} y={cy + 6} textAnchor="middle" fontSize={5} fill="rgba(255,255,255,0.2)" fontFamily="system-ui, sans-serif">RAIPUR</text>
          </svg>
        </div>

        {/* Legend */}
        <div className="flex items-center justify-center gap-4 mt-3 flex-wrap">
          {Object.entries(STATUS).map(([key, val]) => (
            <div key={key} className="flex items-center gap-1.5">
              <div className="w-2.5 h-2.5 rounded-full" style={{ background: val.color }} />
              <span className="text-[10px] font-semibold text-text-secondary">{val.label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* ── GATE REFERENCE BAR ─────────────────────────────── */}
      <div className="mx-4 mt-2 rounded-xl overflow-hidden border border-bg-tertiary">
        <div className="bg-bg-tertiary/60 px-3 py-1.5">
          <p className="text-[9px] font-bold uppercase tracking-widest text-text-muted">Gate Reference</p>
        </div>
        <div className="divide-y divide-bg-tertiary/60">
          {gates.map(gate => {
            const st = STATUS[gate.status] ?? STATUS.OPEN;
            return (
              <button
                key={gate.id}
                onClick={() => onGateClick && onGateClick(gate)}
                className="w-full flex items-center gap-3 px-3 py-2 hover:bg-bg-tertiary/30 transition-colors"
              >
                <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: st.color, boxShadow: `0 0 6px ${st.color}` }} />
                <span className="text-xs font-semibold flex-1 text-left text-text-primary">Gate {gate.id}</span>
                <div className="flex items-center gap-2 text-[10px] text-text-muted">
                  <span style={{ color: st.color }} className="font-bold">{gate.crowd}%</span>
                  <span>{gate.waitTime}m wait</span>
                </div>
                <div
                  className="px-1.5 py-0.5 rounded text-[9px] font-bold"
                  style={{ background: `${st.color}18`, color: st.color, border: `1px solid ${st.color}30` }}
                >
                  {gate.status}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* ── CROWD FORECAST ─────────────────────────────────── */}
      <div className="px-4 pt-4 pb-2">
        <p className="text-xs font-bold text-text-muted uppercase tracking-wider mb-1">Crowd Forecast</p>

        <div className="h-44 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={forecast} margin={{ top: 4, right: 4, left: -28, bottom: 0 }}>
              <XAxis
                dataKey="t"
                tick={{ fontSize: 8, fill: '#4b5563' }}
                tickLine={false}
                axisLine={{ stroke: 'rgba(255,255,255,0.06)' }}
              />
              <YAxis
                domain={[0, 100]}
                tick={{ fontSize: 8, fill: '#4b5563' }}
                tickLine={false}
                axisLine={false}
                ticks={[0, 25, 50, 75, 100]}
              />
              <Tooltip
                contentStyle={{ background: '#0f1623', border: '1px solid #1a2332', borderRadius: 8, fontSize: 11 }}
                labelStyle={{ color: '#94a3b8' }}
                formatter={(v, name) => [`${Math.round(v)}%`, `Gate ${name}`]}
              />
              {/* Warning reference line at 75% */}
              <ReferenceLine y={75} stroke="#f97316" strokeDasharray="4 3" strokeWidth={1} label={{ value: 'Warning', position: 'right', fontSize: 8, fill: '#f97316' }} />
              {gates.map(g => (
                <Line
                  key={g.id}
                  type="monotone"
                  dataKey={g.id}
                  stroke={GATE_LINE_COLORS[g.id] || '#94a3b8'}
                  strokeWidth={1.5}
                  dot={false}
                  activeDot={{ r: 3, strokeWidth: 0 }}
                />
              ))}
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Peak prediction */}
        {peakGate && (
          <p className="text-[11px] text-text-secondary mt-1">
            Predicted peak:{' '}
            <span style={{ color: GATE_LINE_COLORS[peakGate.id] }} className="font-semibold">Gate {peakGate.id}</span>
            {' '}at <span className="font-semibold text-text-primary">{peakGate.crowd}%</span> in ~{peakGate.mins} minutes
          </p>
        )}

        {/* Chart line legend */}
        <div className="flex flex-wrap gap-x-3 gap-y-1 mt-2">
          {gates.map(g => (
            <div key={g.id} className="flex items-center gap-1">
              <div className="w-3 h-0.5 rounded" style={{ background: GATE_LINE_COLORS[g.id] }} />
              <span className="text-[10px] text-text-muted">Gate {g.id}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
