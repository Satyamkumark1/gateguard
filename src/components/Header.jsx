import React from 'react';
import { LogOut, Volume2, VolumeX, AlertTriangle, Play, Square, Zap, Monitor, Globe } from 'lucide-react';
import { cn } from '../lib/utils';

export default function Header({ role, onLogout, isDemoMode, setIsDemoMode, demoElapsed, isEmergency, toggleEmergency, soundEnabled, setSoundEnabled, lang, setLang, LANGUAGES, onOpenMultiTab }) {
  const roleColor = role === 'Fan' ? '#3b82f6' : role === 'Steward' ? '#22c55e' : '#f97316';
  const roleEmoji = role === 'Fan' ? '🎟️' : role === 'Steward' ? '🦺' : '🛡️';

  return (
    <header
      className="sticky top-0 z-50 backdrop-blur-md border-b"
      style={{
        background: isEmergency
          ? 'rgba(239,68,68,0.12)'
          : 'rgba(15,22,35,0.92)',
        borderColor: isEmergency ? 'rgba(239,68,68,0.35)' : 'rgba(255,255,255,0.06)',
        transition: 'all 0.3s ease',
      }}
    >
      <div className="flex items-center px-4 h-14 gap-3">
        {/* Logo */}
        <div className="flex items-center gap-2 flex-1 min-w-0">
          <div
            className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0"
            style={{ background: 'linear-gradient(135deg, #1e3a5f, #0f1e35)', border: '1.5px solid rgba(59,130,246,0.4)' }}
          >
            <span style={{ fontSize: 16 }}>🛡️</span>
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="font-black text-base tracking-tight text-white">GATE<span style={{ color: '#f97316' }}>GUARD</span></span>
            </div>
          </div>

          {/* LIVE indicator */}
          <div className="flex items-center gap-1.5 ml-1 flex-shrink-0">
            <div className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
            <span className="text-[10px] font-bold text-red-400 uppercase tracking-wider">Live</span>
          </div>
        </div>

        {/* Action buttons */}
        <div className="flex items-center gap-1.5 flex-shrink-0">
          <button
            onClick={() => setSoundEnabled(!soundEnabled)}
            className="w-8 h-8 flex items-center justify-center rounded-lg transition-colors"
            style={{ background: 'rgba(255,255,255,0.06)' }}
          >
            {soundEnabled
              ? <Volume2 className="w-4 h-4 text-text-secondary" />
              : <VolumeX className="w-4 h-4 text-text-muted" />}
          </button>

          {/* Language toggle */}
          <div className="relative">
            <select
              value={lang}
              onChange={e => setLang(e.target.value)}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            >
              {LANGUAGES?.map(l => (
                <option key={l.code} value={l.code}>{l.native} ({l.label})</option>
              ))}
            </select>
            <button
              className="flex items-center gap-1.5 px-2.5 h-8 rounded-lg transition-colors"
              style={{ background: 'rgba(255,255,255,0.06)', color: '#94a3b8' }}
              title="Change Language"
            >
              <Globe className="w-4 h-4" />
              <span className="text-[11px] font-bold uppercase">{lang}</span>
            </button>
          </div>

          {/* Multi-tab launcher */}
          {role === 'Authority' && (
            <button
              onClick={onOpenMultiTab}
              className="w-8 h-8 flex items-center justify-center rounded-lg transition-colors"
              style={{ background: 'rgba(255,255,255,0.06)' }}
              title="Open Multi-Tab Demo (M)"
            >
              <Monitor className="w-4 h-4 text-text-secondary" />
            </button>
          )}

          {role === 'Authority' && (
            <button
              onClick={() => setIsDemoMode(!isDemoMode)}
              className="flex items-center gap-1 px-2.5 h-8 rounded-lg text-[11px] font-semibold transition-all"
              style={{
                background: isDemoMode ? 'rgba(167,139,250,0.15)' : 'rgba(255,255,255,0.06)',
                color: isDemoMode ? '#a78bfa' : '#94a3b8',
                border: isDemoMode ? '1px solid rgba(167,139,250,0.35)' : '1px solid rgba(255,255,255,0.08)',
              }}
            >
              {isDemoMode ? <Square className="w-3 h-3" /> : <Play className="w-3 h-3" />}
              Demo
            </button>
          )}

          {role === 'Authority' && (
            <button
              onClick={() => toggleEmergency()}
              className="flex items-center gap-1 px-2.5 h-8 rounded-lg text-[11px] font-bold transition-all"
              style={{
                background: isEmergency ? 'rgba(239,68,68,0.25)' : 'rgba(239,68,68,0.08)',
                color: '#ef4444',
                border: `1px solid ${isEmergency ? 'rgba(239,68,68,0.6)' : 'rgba(239,68,68,0.2)'}`,
                animation: isEmergency ? 'none' : undefined,
              }}
            >
              <AlertTriangle className="w-3 h-3" />
              SOS
            </button>
          )}

          {/* Role pill */}
          <div
            className="flex items-center gap-1 px-2 h-8 rounded-lg text-[10px] font-bold"
            style={{ background: `${roleColor}15`, color: roleColor, border: `1px solid ${roleColor}30` }}
          >
            <span>{roleEmoji}</span>
            <span className="hidden sm:inline">{role}</span>
          </div>

          <button
            onClick={onLogout}
            className="w-8 h-8 flex items-center justify-center rounded-lg transition-colors"
            style={{ background: 'rgba(255,255,255,0.06)' }}
          >
            <LogOut className="w-4 h-4 text-text-muted" />
          </button>
        </div>
      </div>

      {/* Demo progress bar */}
      {isDemoMode && (
        <div className="px-4 pb-2">
          <div className="flex justify-between items-center mb-1">
            <span className="text-[10px] font-bold text-purple-400 flex items-center gap-1">
              <Zap className="w-3 h-3" /> DEMO RUNNING
            </span>
            <span className="text-[10px] text-text-muted">{demoElapsed}s / 90s</span>
          </div>
          <div className="h-1 bg-bg-tertiary rounded-full overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-1000"
              style={{
                width: `${(demoElapsed / 90) * 100}%`,
                background: 'linear-gradient(90deg, #a78bfa, #3b82f6)',
              }}
            />
          </div>
        </div>
      )}
    </header>
  );
}
