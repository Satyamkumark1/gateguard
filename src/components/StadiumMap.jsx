import React, { useState, useMemo } from 'react';
import CanvasHeatmap from './CanvasHeatmap';
import { LineChart, Line, XAxis, YAxis, ReferenceLine, Tooltip, ResponsiveContainer } from 'recharts';

const STATUS = {
  OPEN:     { color: '#22c55e', label: 'OPEN' },
  BUSY:     { color: '#facc15', label: 'BUSY' },
  CROWDED:  { color: '#f97316', label: 'CROWDED' },
  CRITICAL: { color: '#ef4444', label: 'CRITICAL' },
};

const GATE_LINE_COLORS = { A: '#22c55e', B: '#3b82f6', C: '#f97316', D: '#facc15', E: '#a78bfa', F: '#ec4899' };

function buildForecast(gates) {
  const pts = [];
  const vals = {};
  gates.forEach(g => { vals[g.id] = g.crowd; });
  for (let i = 9; i >= 1; i--) {
    const row = { t: `T-${i}` };
    gates.forEach(g => {
      vals[g.id] = Math.max(0, Math.min(100, vals[g.id] + (Math.random() - 0.5) * 14));
      row[g.id] = Math.round(vals[g.id]);
    });
    pts.push(row);
  }
  const now = { t: 'Now' };
  gates.forEach(g => { now[g.id] = g.crowd; vals[g.id] = g.crowd; });
  pts.push(now);
  for (let i = 1; i <= 4; i++) {
    const row = { t: `+${i}` };
    gates.forEach(g => {
      vals[g.id] = Math.max(0, Math.min(100, vals[g.id] + (g.trend === 'up' ? 3 : g.trend === 'down' ? -3 : 0) + (Math.random() - 0.5) * 5));
      row[g.id] = Math.round(vals[g.id]);
    });
    pts.push(row);
  }
  return pts;
}

export default function StadiumMap({ gates, onGateClick, isEmergency, lang }) {
  const forecast = useMemo(() => buildForecast(gates), [gates]);

  const peakGate = useMemo(() => {
    if (!gates.length) return null;
    const g = [...gates].sort((a, b) => b.crowd - a.crowd)[0];
    return { ...g, mins: Math.round(5 + Math.random() * 20), peakCrowd: Math.min(100, g.crowd + Math.floor(Math.random() * 10 + 3)) };
  }, [gates]);

  return (
    <div className="flex flex-col bg-bg-primary pb-20">
      {/* ── VENUE MAP ─────────────────────────────────────── */}
      <div className="px-4 pt-4 pb-2">
        <p className="text-[10px] font-bold text-text-muted uppercase tracking-widest mb-3">
          {lang === 'hi' ? 'स्थल नक्शा' : 'Venue Map'}
        </p>

        {/* Canvas heatmap — centered */}
        <div className="flex justify-center">
          <div style={{ width: '100%', maxWidth: 320 }}>
            <CanvasHeatmap gates={gates} isEmergency={isEmergency} onGateClick={onGateClick} />
          </div>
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

      {/* ── GATE REFERENCE ────────────────────────────────── */}
      <div className="mx-4 mt-2 rounded-xl overflow-hidden border border-bg-tertiary">
        <div className="bg-bg-tertiary/60 px-3 py-1.5">
          <p className="text-[9px] font-bold uppercase tracking-widest text-text-muted">
            {lang === 'hi' ? 'गेट संदर्भ' : 'Gate Reference'}
          </p>
        </div>
        <div className="divide-y divide-bg-tertiary/50">
          {gates.map(gate => {
            const st = STATUS[gate.status] ?? STATUS.OPEN;
            const isBlock = isEmergency && gate.id !== 'A' && gate.id !== 'D';
            return (
              <button
                key={gate.id}
                onClick={() => onGateClick && onGateClick(gate)}
                className="w-full flex items-center gap-3 px-3 py-2 hover:bg-bg-tertiary/30 transition-colors"
                style={{ opacity: isBlock ? 0.45 : 1 }}
              >
                <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: st.color, boxShadow: `0 0 6px ${st.color}` }} />
                <span className="text-xs font-semibold flex-1 text-left">Gate {gate.id}</span>
                <div className="flex items-center gap-2 text-[10px] text-text-muted">
                  <span style={{ color: st.color }} className="font-bold">{gate.crowd}%</span>
                  <span>{gate.waitTime}m wait</span>
                </div>
                <div className="px-1.5 py-0.5 rounded text-[9px] font-bold" style={{ background: `${st.color}18`, color: st.color, border: `1px solid ${st.color}30` }}>
                  {isBlock ? 'DIVERTED' : st.label}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* ── CROWD FORECAST ────────────────────────────────── */}
      <div className="px-4 pt-4">
        <p className="text-[10px] font-bold text-text-muted uppercase tracking-widest mb-1">
          {lang === 'hi' ? 'भीड़ पूर्वानुमान' : 'Crowd Forecast'}
        </p>
        <div className="h-44">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={forecast} margin={{ top: 4, right: 4, left: -28, bottom: 0 }}>
              <XAxis dataKey="t" tick={{ fontSize: 8, fill: '#4b5563' }} tickLine={false} axisLine={{ stroke: 'rgba(255,255,255,0.05)' }} />
              <YAxis domain={[0, 100]} tick={{ fontSize: 8, fill: '#4b5563' }} tickLine={false} axisLine={false} ticks={[0, 25, 50, 75, 100]} />
              <Tooltip
                contentStyle={{ background: '#0f1623', border: '1px solid #1a2332', borderRadius: 8, fontSize: 11 }}
                labelStyle={{ color: '#94a3b8' }}
                formatter={(v, name) => [`${Math.round(v)}%`, `Gate ${name}`]}
              />
              <ReferenceLine y={75} stroke="#f97316" strokeDasharray="4 3" strokeWidth={1} label={{ value: 'Warning', position: 'right', fontSize: 8, fill: '#f97316' }} />
              {gates.map(g => (
                <Line key={g.id} type="monotone" dataKey={g.id} stroke={GATE_LINE_COLORS[g.id]} strokeWidth={1.5} dot={false} activeDot={{ r: 3, strokeWidth: 0 }} />
              ))}
            </LineChart>
          </ResponsiveContainer>
        </div>
        {peakGate && (
          <p className="text-[11px] text-text-secondary mt-1">
            Predicted peak:{' '}
            <span style={{ color: GATE_LINE_COLORS[peakGate.id] }} className="font-semibold">Gate {peakGate.id}</span>
            {' '}at <span className="font-semibold text-text-primary">{peakGate.peakCrowd}%</span> in ~{peakGate.mins} min
          </p>
        )}
        <div className="flex flex-wrap gap-x-3 gap-y-1 mt-2 pb-2">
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
