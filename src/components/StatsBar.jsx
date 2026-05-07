import React from 'react';
import { Users, AlertCircle, Clock, Bell } from 'lucide-react';

export default function StatsBar({ gates, advisoriesCount, logsCount }) {
  const avgCrowd = Math.round(gates.reduce((a, g) => a + g.crowd, 0) / (gates.length || 1));
  const criticalCount = gates.filter(g => g.status === 'CRITICAL' || g.status === 'CROWDED').length;
  const sessionSecs = Math.floor((Date.now() - (window._sessionStart ?? (window._sessionStart = Date.now()))) / 1000);
  const mm = String(Math.floor(sessionSecs / 60)).padStart(2, '0');
  const ss = String(sessionSecs % 60).padStart(2, '0');
  const alertsCount = advisoriesCount + logsCount;

  const stats = [
    { label: 'AVG CROWD', value: `${avgCrowd}%`, color: '#facc15', icon: <Users className="w-3 h-3" /> },
    { label: 'CRITICAL', value: criticalCount, color: criticalCount > 0 ? '#ef4444' : '#4b5563', icon: <AlertCircle className="w-3 h-3" /> },
    { label: 'SESSION', value: `${mm}:${ss}`, color: '#3b82f6', icon: <Clock className="w-3 h-3" /> },
    { label: 'ALERTS', value: alertsCount, color: alertsCount > 0 ? '#f97316' : '#4b5563', icon: <Bell className="w-3 h-3" /> },
  ];

  return (
    <div
      className="grid border-b"
      style={{
        gridTemplateColumns: 'repeat(4, 1fr)',
        borderColor: 'rgba(255,255,255,0.06)',
        background: 'rgba(15,22,35,0.6)',
      }}
    >
      {stats.map((s, i) => (
        <div
          key={s.label}
          className="flex flex-col items-center justify-center py-2.5 px-1"
          style={{ borderRight: i < 3 ? '1px solid rgba(255,255,255,0.05)' : 'none' }}
        >
          <div className="flex items-center gap-1 mb-0.5" style={{ color: s.color }}>
            {s.icon}
            <span className="text-base font-black leading-none" style={{ color: s.color }}>
              {s.value}
            </span>
          </div>
          <span className="text-[8px] font-bold uppercase tracking-widest" style={{ color: 'rgba(255,255,255,0.3)' }}>
            {s.label}
          </span>
        </div>
      ))}
    </div>
  );
}
