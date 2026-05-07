import React, { useState } from 'react';
import { ShieldAlert, Ticket, HardHat, ChevronRight } from 'lucide-react';

const ROLES = [
  {
    id: 'Fan',
    icon: '🎟️',
    title: 'Fan',
    badge: null,
    desc: 'Gate recommender, crowd updates & community feed',
    color: '#3b82f6',
    grad: 'linear-gradient(135deg, rgba(59,130,246,0.12), rgba(6,182,212,0.06))',
    borderHover: 'rgba(59,130,246,0.5)',
  },
  {
    id: 'Steward',
    icon: '🦺',
    title: 'Steward',
    badge: null,
    desc: 'Gate monitoring, incident reporting & crowd management',
    color: '#22c55e',
    grad: 'linear-gradient(135deg, rgba(34,197,94,0.12), rgba(16,185,129,0.06))',
    borderHover: 'rgba(34,197,94,0.5)',
  },
  {
    id: 'Authority',
    icon: '🛡️',
    title: 'Authority',
    badge: 'FULL ACCESS',
    desc: 'Full dashboard control, emergency management & AI intel',
    color: '#f97316',
    grad: 'linear-gradient(135deg, rgba(249,115,22,0.12), rgba(234,179,8,0.06))',
    borderHover: 'rgba(249,115,22,0.5)',
  },
];

export default function RolePicker({ setRole }) {
  const [hovered, setHovered] = useState(null);

  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center p-6"
      style={{ background: 'var(--bg-primary, #080c12)' }}
    >
      {/* Ambient glow */}
      <div style={{
        position: 'fixed', top: '-15%', left: '-10%', width: 400, height: 400,
        background: 'radial-gradient(circle, rgba(249,115,22,0.07) 0%, transparent 70%)',
        pointerEvents: 'none',
      }} />
      <div style={{
        position: 'fixed', bottom: '-15%', right: '-10%', width: 350, height: 350,
        background: 'radial-gradient(circle, rgba(59,130,246,0.07) 0%, transparent 70%)',
        pointerEvents: 'none',
      }} />

      {/* Logo */}
      <div className="mb-8 text-center">
        <div
          className="w-16 h-16 rounded-2xl flex items-center justify-center text-3xl mb-4 mx-auto"
          style={{
            background: 'linear-gradient(135deg, #1e3a5f, #0f1e35)',
            border: '2px solid rgba(59,130,246,0.35)',
            boxShadow: '0 0 32px rgba(59,130,246,0.2)',
          }}
        >
          🛡️
        </div>
        <h1 className="text-3xl font-black tracking-tight text-white">
          GATE<span style={{ color: '#f97316' }}>GUARD</span>
        </h1>
        <p className="text-sm text-text-muted mt-2">SVNS Stadium, Raipur • IPL 2026</p>
      </div>

      <p className="text-text-secondary text-sm mb-6 text-center max-w-xs">
        Select your role to access the crowd intelligence dashboard
      </p>

      {/* Role cards */}
      <div className="w-full max-w-sm flex flex-col gap-3">
        {ROLES.map(r => (
          <button
            key={r.id}
            onClick={() => setRole(r.id)}
            onMouseEnter={() => setHovered(r.id)}
            onMouseLeave={() => setHovered(null)}
            className="w-full text-left rounded-2xl p-4 transition-all duration-300 active:scale-[0.98]"
            style={{
              background: hovered === r.id ? r.grad : 'rgba(15,22,35,0.8)',
              border: `1.5px solid ${hovered === r.id ? r.borderHover : 'rgba(255,255,255,0.07)'}`,
              boxShadow: hovered === r.id ? `0 8px 32px ${r.color}18` : 'none',
              transform: hovered === r.id ? 'translateY(-2px)' : 'none',
            }}
          >
            <div className="flex items-center gap-3">
              {/* Icon */}
              <div
                className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl flex-shrink-0"
                style={{
                  background: `${r.color}14`,
                  border: `1px solid ${r.color}28`,
                }}
              >
                {r.icon}
              </div>

              {/* Text */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-0.5">
                  <span className="text-base font-bold text-white">{r.title}</span>
                  {r.badge && (
                    <span
                      className="text-[8px] font-black px-1.5 py-0.5 rounded"
                      style={{ background: `${r.color}20`, color: r.color, border: `1px solid ${r.color}35` }}
                    >
                      {r.badge}
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-text-muted leading-snug">{r.desc}</p>
              </div>

              <ChevronRight className="w-4 h-4 flex-shrink-0" style={{ color: hovered === r.id ? r.color : 'rgba(255,255,255,0.2)' }} />
            </div>
          </button>
        ))}
      </div>

      <p className="text-[10px] text-text-muted mt-6 text-center">
        Session stored locally • No account required
      </p>
    </div>
  );
}
