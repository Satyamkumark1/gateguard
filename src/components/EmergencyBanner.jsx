import React from 'react';
import { AlertTriangle } from 'lucide-react';

export default function EmergencyBanner({ isEmergency }) {
  if (!isEmergency) return null;

  return (
    <div
      className="flex items-center gap-3 px-4 py-2.5"
      style={{
        background: 'rgba(239,68,68,0.15)',
        borderBottom: '1.5px solid rgba(239,68,68,0.4)',
        animation: 'emergency-pulse 1.5s ease-in-out infinite',
      }}
    >
      <AlertTriangle className="w-4 h-4 text-red-400 flex-shrink-0" style={{ animation: 'pulse-glow 1s infinite' }} />
      <p className="text-xs font-bold text-red-300 flex-1">
        🚨 EMERGENCY ACTIVE — Gates A & D only. Follow steward instructions.
      </p>
      <div
        className="flex-shrink-0 px-2 py-0.5 rounded text-[9px] font-black text-red-400"
        style={{ background: 'rgba(239,68,68,0.2)', border: '1px solid rgba(239,68,68,0.4)' }}
      >
        LIVE
      </div>
    </div>
  );
}
