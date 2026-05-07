import React, { useMemo } from 'react';
import { ArrowUpRight, ArrowDownRight, Minus, Clock, Users, ChevronRight } from 'lucide-react';
import { cn } from '../lib/utils';
import { AreaChart, Area, ResponsiveContainer } from 'recharts';

const STATUS_META = {
  OPEN:     { color: '#22c55e', bg: 'rgba(34,197,94,0.08)',   border: 'rgba(34,197,94,0.2)',   text: '#22c55e' },
  BUSY:     { color: '#facc15', bg: 'rgba(250,204,21,0.08)',  border: 'rgba(250,204,21,0.2)',  text: '#facc15' },
  CROWDED:  { color: '#f97316', bg: 'rgba(249,115,22,0.1)',   border: 'rgba(249,115,22,0.25)', text: '#f97316' },
  CRITICAL: { color: '#ef4444', bg: 'rgba(239,68,68,0.12)',   border: 'rgba(239,68,68,0.4)',   text: '#ef4444' },
};

export default function GateCard({ gate, onClick }) {
  const meta = STATUS_META[gate.status] ?? STATUS_META.OPEN;
  const isCritical = gate.status === 'CRITICAL';

  const sparklineData = useMemo(() =>
    Array.from({ length: 12 }, (_, i) => ({
      v: Math.max(0, Math.min(100, gate.crowd + (Math.random() - 0.48) * 18))
    })), [gate.id]);

  return (
    <button
      onClick={() => onClick(gate)}
      className="w-full text-left rounded-2xl overflow-hidden transition-all duration-300 active:scale-[0.98]"
      style={{
        background: meta.bg,
        border: `1.5px solid ${meta.border}`,
        boxShadow: isCritical ? `0 0 20px rgba(239,68,68,0.2)` : 'none',
      }}
    >
      {/* Top section */}
      <div className="p-3.5 pb-2">
        <div className="flex items-start justify-between mb-2">
          <div className="flex items-center gap-2">
            {/* Status dot with pulse for critical */}
            <div className="relative w-2.5 h-2.5 flex-shrink-0">
              {isCritical && (
                <div
                  className="absolute inset-0 rounded-full"
                  style={{ background: meta.color, animation: 'ping 1.2s cubic-bezier(0,0,0.2,1) infinite', opacity: 0.5 }}
                />
              )}
              <div className="absolute inset-0 rounded-full" style={{ background: meta.color }} />
            </div>
            <div>
              <p className="text-[10px] text-text-muted font-medium leading-none mb-0.5">
                {gate.label || `Gate ${gate.id}`}
              </p>
              <p className="text-xs font-bold text-text-secondary">
                {gate.id === 'A' ? 'North' : gate.id === 'B' ? 'North-East' : gate.id === 'C' ? 'East' : gate.id === 'D' ? 'South' : gate.id === 'E' ? 'South-West' : 'West'} Entrance
              </p>
            </div>
          </div>
          <div
            className="px-2 py-0.5 rounded-md text-[9px] font-black tracking-wider flex-shrink-0"
            style={{ background: `${meta.color}20`, color: meta.color, border: `1px solid ${meta.color}35` }}
          >
            {gate.status}
          </div>
        </div>

        <div className="flex items-end justify-between">
          {/* Crowd % */}
          <div>
            <div className="flex items-baseline gap-1">
              <span className="text-3xl font-black leading-none" style={{ color: meta.color }}>
                {Math.round(gate.crowd)}
              </span>
              <span className="text-sm font-bold text-text-muted">%</span>
              <span className="ml-0.5">
                {gate.trend === 'up' ? <ArrowUpRight className="w-3.5 h-3.5 text-red-400" /> :
                 gate.trend === 'down' ? <ArrowDownRight className="w-3.5 h-3.5 text-green-400" /> :
                 <Minus className="w-3.5 h-3.5 text-text-muted" />}
              </span>
            </div>
            <div className="flex items-center gap-2.5 mt-1">
              <span className="flex items-center gap-1 text-[10px] text-text-muted">
                <Clock className="w-2.5 h-2.5" />~{gate.waitTime}m wait
              </span>
            </div>
          </div>

          {/* Sparkline */}
          <div className="w-20 h-10">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={sparklineData}>
                <defs>
                  <linearGradient id={`sg-${gate.id}`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={meta.color} stopOpacity={0.3} />
                    <stop offset="95%" stopColor={meta.color} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <Area
                  type="monotone"
                  dataKey="v"
                  stroke={meta.color}
                  strokeWidth={1.5}
                  fill={`url(#sg-${gate.id})`}
                  isAnimationActive={false}
                  dot={false}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Progress bar at bottom */}
      <div className="h-1 w-full" style={{ background: 'rgba(255,255,255,0.04)' }}>
        <div
          className="h-full transition-all duration-1000"
          style={{
            width: `${gate.crowd}%`,
            background: `linear-gradient(90deg, ${meta.color}88, ${meta.color})`,
          }}
        />
      </div>
    </button>
  );
}
