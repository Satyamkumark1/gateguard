import React, { useState, useRef } from 'react';
import { Ticket, ChevronRight, CheckCircle, AlertCircle, Scan, ArrowRight } from 'lucide-react';
import { cn } from '../lib/utils';

/* ─── Demo Tickets ───────────────────────────── */
const TICKETS = {
  'RCB2026A': {
    fan: 'Arjun Sharma',
    match: 'RCB vs MI',
    date: 'Sat, 17 May 2026',
    time: '7:30 PM IST',
    stadium: 'SVNS Stadium, Raipur',
    stand: 'North Stand',
    block: 'L3',
    row: '12',
    seat: '24',
    gate: 'Gate A',
    team: { name: 'RCB', color: '#dc2626', emoji: '🔴' },
    category: 'General',
    tier: 'Lower Tier',
  },
  'MI2026B': {
    fan: 'Priya Nair',
    match: 'MI vs CSK',
    date: 'Sun, 18 May 2026',
    time: '3:30 PM IST',
    stadium: 'SVNS Stadium, Raipur',
    stand: 'East Stand',
    block: 'U5',
    row: '7',
    seat: '11',
    gate: 'Gate B',
    team: { name: 'MI', color: '#3b82f6', emoji: '🔵' },
    category: 'Premium',
    tier: 'Upper Tier',
  },
  'CSK2026C': {
    fan: 'Rahul Verma',
    match: 'CSK vs KKR',
    date: 'Mon, 19 May 2026',
    time: '7:30 PM IST',
    stadium: 'SVNS Stadium, Raipur',
    stand: 'South Stand',
    block: 'L9',
    row: '3',
    seat: '6',
    gate: 'Gate D',
    team: { name: 'CSK', color: '#facc15', emoji: '🟡' },
    category: 'VIP',
    tier: 'Lower Tier',
  },
};

/* ─── Barcode SVG ───────────────────────────── */
function Barcode({ seed = 42 }) {
  const bars = Array.from({ length: 40 }, (_, i) => {
    const w = ((seed * (i + 3) * 7 + i * 13) % 3) + 1;
    return w;
  });
  let x = 0;
  return (
    <svg viewBox={`0 0 120 36`} className="w-full h-9" style={{ display: 'block' }}>
      {bars.map((w, i) => {
        const rx = x;
        x += w + 1;
        const isBlack = i % 2 === 0;
        return isBlack ? (
          <rect key={i} x={rx} y={2} width={w} height={32} fill="rgba(255,255,255,0.75)" rx="0.5" />
        ) : null;
      })}
    </svg>
  );
}

/* ─── Ticket Card ───────────────────────────── */
function DigitalTicket({ ticket, code }) {
  const tc = ticket.team.color;

  return (
    <div
      className="w-full max-w-sm mx-auto rounded-3xl overflow-hidden animate-fade-in"
      style={{
        background: `linear-gradient(145deg, #0f1a2e, #0a1120)`,
        border: `1.5px solid ${tc}50`,
        boxShadow: `0 0 0 1px ${tc}20, 0 24px 64px ${tc}22, 0 4px 12px rgba(0,0,0,0.6)`,
      }}
    >
      {/* Header strip */}
      <div
        className="px-5 pt-5 pb-4"
        style={{
          background: `linear-gradient(135deg, ${tc}18, ${tc}08)`,
          borderBottom: `1px dashed ${tc}30`,
        }}
      >
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <div
              className="w-8 h-8 rounded-xl flex items-center justify-center text-lg font-black"
              style={{ background: `${tc}18`, border: `1px solid ${tc}35` }}
            >
              🛡️
            </div>
            <div>
              <p className="text-[9px] font-black tracking-[0.2em] text-text-muted uppercase">GateGuard</p>
              <p className="text-[10px] font-bold" style={{ color: tc }}>IPL 2026 · E-Ticket</p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-[9px] text-text-muted">Ticket ID</p>
            <p className="text-xs font-black text-white font-mono">{code}</p>
          </div>
        </div>

        {/* Match title */}
        <div className="flex items-center gap-2 mb-1">
          <span className="text-2xl">{ticket.team.emoji}</span>
          <h2 className="text-xl font-black text-white tracking-tight">{ticket.match}</h2>
        </div>
        <p className="text-xs text-text-muted">{ticket.date} · {ticket.time}</p>
        <p className="text-[11px] text-text-muted mt-0.5">📍 {ticket.stadium}</p>
      </div>

      {/* Seat details grid */}
      <div className="px-5 py-4 grid grid-cols-3 gap-3">
        {[
          { label: 'Stand',   val: ticket.stand },
          { label: 'Block',   val: ticket.block },
          { label: 'Row',     val: ticket.row },
          { label: 'Seat',    val: ticket.seat },
          { label: 'Gate',    val: ticket.gate },
          { label: 'Tier',    val: ticket.tier },
        ].map(f => (
          <div key={f.label} className="bg-white/4 rounded-xl p-2.5 text-center">
            <p className="text-[9px] text-text-muted font-bold uppercase tracking-wider mb-0.5">{f.label}</p>
            <p className="text-sm font-black text-white">{f.val}</p>
          </div>
        ))}
      </div>

      {/* Fan name + category */}
      <div
        className="mx-5 mb-4 rounded-xl px-4 py-2.5 flex items-center justify-between"
        style={{ background: `${tc}10`, border: `1px solid ${tc}25` }}
      >
        <div>
          <p className="text-[9px] text-text-muted font-bold uppercase tracking-wider">Ticket Holder</p>
          <p className="text-sm font-black text-white">{ticket.fan}</p>
        </div>
        <div
          className="px-2.5 py-1 rounded-lg text-[9px] font-black tracking-wider"
          style={{ background: `${tc}20`, color: tc, border: `1px solid ${tc}35` }}
        >
          {ticket.category}
        </div>
      </div>

      {/* Tear line */}
      <div className="flex items-center px-5 gap-1 mb-4">
        <div className="w-3 h-3 rounded-full" style={{ background: '#080c12', border: `1px solid ${tc}20` }} />
        <div className="flex-1 border-t border-dashed" style={{ borderColor: `${tc}25` }} />
        <div className="w-3 h-3 rounded-full" style={{ background: '#080c12', border: `1px solid ${tc}20` }} />
      </div>

      {/* Barcode */}
      <div className="px-6 pb-5">
        <Barcode seed={code.charCodeAt(0) + code.charCodeAt(1)} />
        <p className="text-center text-[9px] text-text-muted mt-1.5 font-mono tracking-widest">{code}-{ticket.block}-R{ticket.row}-S{ticket.seat}</p>
      </div>
    </div>
  );
}

/* ─── Main Component ─────────────────────────── */
export default function FanTicketLogin({ onLogin }) {
  const [code, setCode]         = useState('');
  const [ticket, setTicket]     = useState(null);
  const [error, setError]       = useState('');
  const [step, setStep]         = useState('enter'); // 'enter' | 'preview'
  const inputRef                = useRef(null);

  const handleLookup = (val) => {
    const upper = (val || code).toUpperCase().trim();
    const found = TICKETS[upper];
    setError('');
    if (!upper) return;
    if (found) {
      setTicket(found);
      setStep('preview');
    } else {
      setError('Ticket not found. Try: RCB2026A, MI2026B or CSK2026C');
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') handleLookup();
  };

  const fillDemo = (demoCode) => {
    setCode(demoCode);
    handleLookup(demoCode);
  };

  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center p-5 relative overflow-hidden"
      style={{ background: '#080c12' }}
    >
      {/* Ambient glows */}
      <div style={{ position: 'fixed', top: '-20%', left: '-15%', width: 500, height: 500, background: 'radial-gradient(circle, rgba(249,115,22,0.06) 0%, transparent 70%)', pointerEvents: 'none' }} />
      <div style={{ position: 'fixed', bottom: '-20%', right: '-15%', width: 450, height: 450, background: 'radial-gradient(circle, rgba(59,130,246,0.07) 0%, transparent 70%)', pointerEvents: 'none' }} />

      <div className="w-full max-w-sm">
        {step === 'enter' && (
          <div className="animate-fade-in">
            {/* Logo */}
            <div className="text-center mb-8">
              <div
                className="w-16 h-16 rounded-2xl flex items-center justify-center text-3xl mb-4 mx-auto"
                style={{ background: 'linear-gradient(135deg, #1e3a5f, #0f1e35)', border: '2px solid rgba(59,130,246,0.35)', boxShadow: '0 0 32px rgba(59,130,246,0.18)' }}
              >
                🛡️
              </div>
              <h1 className="text-3xl font-black tracking-tight text-white">
                GATE<span style={{ color: '#f97316' }}>GUARD</span>
              </h1>
              <p className="text-sm text-text-muted mt-1.5">SVNS Stadium, Raipur · IPL 2026</p>
            </div>

            {/* Ticket entry card */}
            <div
              className="rounded-2xl p-5 mb-4"
              style={{ background: '#0f1623', border: '1.5px solid rgba(255,255,255,0.07)' }}
            >
              <div className="flex items-center gap-2 mb-4">
                <div className="w-8 h-8 rounded-xl bg-accent-blue/15 border border-accent-blue/25 flex items-center justify-center">
                  <Ticket className="w-4 h-4 text-accent-blue" />
                </div>
                <div>
                  <p className="text-sm font-bold text-text-primary">Fan Login</p>
                  <p className="text-[11px] text-text-muted">Enter your ticket code to access</p>
                </div>
              </div>

              <label className="text-[10px] font-bold text-text-muted uppercase tracking-wider mb-1.5 block">
                Ticket Code
              </label>
              <div className="flex gap-2">
                <input
                  ref={inputRef}
                  type="text"
                  value={code}
                  onChange={e => { setCode(e.target.value.toUpperCase()); setError(''); }}
                  onKeyDown={handleKeyDown}
                  placeholder="e.g. RCB2026A"
                  maxLength={12}
                  className="flex-1 bg-bg-tertiary border border-bg-tertiary focus:border-accent-blue/50 rounded-xl px-3 py-2.5 text-sm text-text-primary outline-none transition-colors placeholder:text-text-muted font-mono tracking-widest"
                />
                <button
                  onClick={() => handleLookup()}
                  className="w-11 h-11 rounded-xl bg-accent-blue/15 border border-accent-blue/30 hover:bg-accent-blue/25 text-accent-blue flex items-center justify-center transition-all active:scale-95"
                >
                  <Scan className="w-4.5 h-4.5" style={{ width: 18, height: 18 }} />
                </button>
              </div>

              {error && (
                <div className="flex items-start gap-2 mt-3 p-3 rounded-xl bg-accent-red/8 border border-accent-red/20 animate-fade-in">
                  <AlertCircle className="w-3.5 h-3.5 text-accent-red mt-0.5 flex-shrink-0" />
                  <p className="text-[11px] text-accent-red leading-snug">{error}</p>
                </div>
              )}
            </div>

            {/* Demo tickets */}
            <div
              className="rounded-2xl p-4"
              style={{ background: '#0f1623', border: '1.5px solid rgba(255,255,255,0.05)' }}
            >
              <p className="text-[10px] font-bold text-text-muted uppercase tracking-wider mb-3">Demo Tickets — Tap to Load</p>
              <div className="flex flex-col gap-2">
                {Object.entries(TICKETS).map(([tc, t]) => (
                  <button
                    key={tc}
                    onClick={() => fillDemo(tc)}
                    className="flex items-center gap-3 p-2.5 rounded-xl bg-bg-tertiary hover:bg-bg-primary border border-transparent hover:border-white/8 transition-all text-left active:scale-[0.98]"
                  >
                    <span className="text-xl">{t.team.emoji}</span>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-bold text-text-primary">{t.match}</p>
                      <p className="text-[10px] text-text-muted">{t.fan} · Block {t.block}, Seat {t.seat}</p>
                    </div>
                    <code className="text-[9px] font-mono text-text-muted bg-bg-primary px-1.5 py-0.5 rounded-md">{tc}</code>
                  </button>
                ))}
              </div>
            </div>

            {/* Staff entry */}
            <div className="flex items-center gap-3 mt-4">
              <div className="flex-1 border-t border-white/6" />
              <span className="text-[10px] text-text-muted">or</span>
              <div className="flex-1 border-t border-white/6" />
            </div>
            <div className="flex gap-2 mt-4">
              {['Steward', 'Authority'].map(r => (
                <button
                  key={r}
                  onClick={() => onLogin({ role: r, ticket: null })}
                  className="flex-1 py-2.5 rounded-xl text-xs font-bold border transition-all active:scale-95"
                  style={{
                    background: r === 'Steward' ? 'rgba(34,197,94,0.08)' : 'rgba(249,115,22,0.08)',
                    borderColor: r === 'Steward' ? 'rgba(34,197,94,0.25)' : 'rgba(249,115,22,0.25)',
                    color: r === 'Steward' ? '#22c55e' : '#f97316',
                  }}
                >
                  {r === 'Steward' ? '🦺' : '🛡️'} {r}
                </button>
              ))}
            </div>
          </div>
        )}

        {step === 'preview' && ticket && (
          <div className="animate-fade-in">
            <div className="flex items-center gap-2 mb-5">
              <div className="flex items-center gap-1.5 text-accent-green text-sm font-bold">
                <CheckCircle className="w-4 h-4" />
                Ticket Verified!
              </div>
              <div className="flex-1 border-t border-white/8" />
              <button
                onClick={() => { setStep('enter'); setTicket(null); setCode(''); }}
                className="text-[11px] text-text-muted hover:text-text-secondary transition-colors"
              >
                ← Change
              </button>
            </div>

            <DigitalTicket ticket={ticket} code={code.toUpperCase()} />

            <button
              onClick={() => onLogin({ role: 'Fan', ticket, seatCode: `${ticket.block}-R${ticket.row}-S${ticket.seat}` })}
              className="w-full mt-5 py-4 rounded-2xl font-black text-base text-white flex items-center justify-center gap-2 transition-all active:scale-[0.98]"
              style={{
                background: `linear-gradient(135deg, ${ticket.team.color}, ${ticket.team.color}bb)`,
                boxShadow: `0 6px 32px ${ticket.team.color}40`,
              }}
            >
              Enter Stadium
              <ArrowRight className="w-5 h-5" />
            </button>
            <p className="text-center text-[10px] text-text-muted mt-3">
              Assigned gate: <strong className="text-text-secondary">{ticket.gate}</strong> · Block {ticket.block}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
