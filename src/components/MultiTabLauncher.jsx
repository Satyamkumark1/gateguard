import React, { useState } from 'react';
import { ExternalLink, Monitor, Smartphone, Copy, CheckCircle } from 'lucide-react';

export default function MultiTabLauncher({ isOpen, onClose }) {
  const [copied, setCopied] = useState(false);
  const base = window.location.origin;

  function openRole(role) {
    window.open(`${base}/?autoRole=${role}`, `gateguard_${role}`, 'width=420,height=820,scrollbars=yes');
  }

  function openAll() {
    setTimeout(() => openRole('Fan'), 0);
    setTimeout(() => openRole('Steward'), 300);
    setTimeout(() => openRole('Authority'), 600);
    onClose();
  }

  function copyLink() {
    navigator.clipboard.writeText(base);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[900] flex items-end justify-center"
      style={{ background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(8px)' }}
      onClick={onClose}
    >
      <div
        className="w-full max-w-sm rounded-t-3xl p-5 pb-8"
        style={{ background: '#0f1623', border: '1px solid rgba(255,255,255,0.08)' }}
        onClick={e => e.stopPropagation()}
      >
        {/* Handle */}
        <div className="flex justify-center mb-4">
          <div className="w-10 h-1 rounded-full" style={{ background: 'rgba(255,255,255,0.15)' }} />
        </div>

        <h3 className="text-base font-black mb-1">Multi-Tab Live Demo</h3>
        <p className="text-xs text-text-muted mb-5">Open all 3 roles simultaneously to demo real-time cross-tab sync</p>

        {/* Open all button */}
        <button
          onClick={openAll}
          className="w-full py-3.5 rounded-2xl font-black text-sm mb-3 flex items-center justify-center gap-2"
          style={{
            background: 'linear-gradient(135deg, #f97316, #facc15)',
            color: '#080c12',
            boxShadow: '0 4px 20px rgba(249,115,22,0.4)',
          }}
        >
          <Monitor className="w-4 h-4" />
          Open All 3 Roles (Fan + Steward + Authority)
        </button>

        {/* Individual role buttons */}
        <div className="grid grid-cols-3 gap-2 mb-4">
          {[
            { role: 'Fan', color: '#3b82f6', emoji: '🎟️' },
            { role: 'Steward', color: '#22c55e', emoji: '🦺' },
            { role: 'Authority', color: '#f97316', emoji: '🛡️' },
          ].map(r => (
            <button
              key={r.role}
              onClick={() => openRole(r.role)}
              className="py-2.5 rounded-xl text-xs font-bold flex flex-col items-center gap-1"
              style={{ background: `${r.color}14`, border: `1px solid ${r.color}30`, color: r.color }}
            >
              <span className="text-lg">{r.emoji}</span>
              {r.role}
              <ExternalLink className="w-3 h-3 opacity-60" />
            </button>
          ))}
        </div>

        {/* Copy link */}
        <button
          onClick={copyLink}
          className="w-full py-2.5 rounded-xl text-xs font-semibold flex items-center justify-center gap-2"
          style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)', color: '#94a3b8' }}
        >
          {copied ? <CheckCircle className="w-3.5 h-3.5 text-green-400" /> : <Copy className="w-3.5 h-3.5" />}
          {copied ? 'Copied!' : `Copy link: ${base}`}
        </button>

        <p className="text-[10px] text-text-muted text-center mt-3">
          All tabs sync in real-time via BroadcastChannel API — no server needed
        </p>
      </div>
    </div>
  );
}
