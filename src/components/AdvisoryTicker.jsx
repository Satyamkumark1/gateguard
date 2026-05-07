import React from 'react';

export default function AdvisoryTicker({ advisories }) {
  const msgs = advisories && advisories.length > 0
    ? advisories
    : ['🏟️ IPL 2026 — SVNS Stadium, Raipur — All systems operational — Enjoy the match!'];

  const text = msgs.join('   ●   ');

  return (
    <div
      className="flex items-center overflow-hidden"
      style={{
        background: 'rgba(249,115,22,0.06)',
        borderBottom: '1px solid rgba(249,115,22,0.15)',
        height: 30,
      }}
    >
      {/* "ADVISORY" badge */}
      <div
        className="flex-shrink-0 px-2.5 h-full flex items-center"
        style={{
          background: '#f97316',
          fontSize: 9,
          fontWeight: 800,
          letterSpacing: '1px',
          color: 'white',
        }}
      >
        ADVISORY
      </div>

      {/* Scrolling text */}
      <div className="relative flex-1 overflow-hidden h-full flex items-center">
        <div
          className="absolute whitespace-nowrap text-[11px] font-medium text-text-secondary"
          style={{ animation: 'marquee 28s linear infinite' }}
        >
          {text}&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;{text}
        </div>
      </div>
    </div>
  );
}
