import React, { useState, useCallback } from 'react';
import { Navigation, X, Star, MapPin } from 'lucide-react';
import { cn } from '../lib/utils';
import { useI18n } from '../hooks/useI18n';

// Math & Geometry Helpers
function degToRad(deg) {
  return (deg - 90) * Math.PI / 180;
}

function getPos(cx, cy, r, angleDeg) {
  const rad = degToRad(angleDeg);
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
}

function getWedge(cx, cy, r1, r2, startAngle, endAngle) {
  const startRad = degToRad(startAngle);
  const endRad = degToRad(endAngle);
  const x1 = cx + r1 * Math.cos(startRad);
  const y1 = cy + r1 * Math.sin(startRad);
  const x2 = cx + r2 * Math.cos(startRad);
  const y2 = cy + r2 * Math.sin(startRad);
  const x3 = cx + r2 * Math.cos(endRad);
  const y3 = cy + r2 * Math.sin(endRad);
  const x4 = cx + r1 * Math.cos(endRad);
  const y4 = cy + r1 * Math.sin(endRad);
  const largeArc = endAngle - startAngle > 180 ? 1 : 0;
  return `M ${x1} ${y1} L ${x2} ${y2} A ${r2} ${r2} 0 ${largeArc} 1 ${x3} ${y3} L ${x4} ${y4} A ${r1} ${r1} 0 ${largeArc} 0 ${x1} ${y1} Z`;
}

function getRoutePath(p1, p2) {
  const cx = 350, cy = 350;
  const mx = (p1.x + p2.x) / 2;
  const my = (p1.y + p2.y) / 2;
  const dx = mx - cx;
  const dy = my - cy;
  const dist = Math.sqrt(dx * dx + dy * dy) || 1;
  const push = 100; // Push curve outwards from center
  const qx = mx + (dx / dist) * push;
  const qy = my + (dy / dist) * push;
  return `M ${p1.x} ${p1.y} Q ${qx} ${qy} ${p2.x} ${p2.y}`;
}

// Stadium Constants
const CX = 350;
const CY = 350;
const GATE_RADIUS = 310;
const OUTER_R = 260;
const INNER_R = 190;
const PITCH_R = 130;

// Gate locations (0 is top/North)
const GATE_ANGLES = { A: 0, B: 60, C: 120, D: 180, E: 240, F: 300 };
const GATE_PINS = Object.entries(GATE_ANGLES).map(([id, a]) => ({ id, a, ...getPos(CX, CY, GATE_RADIUS, a) }));

// Seating Blocks (12 wedges per tier)
const SEAT_BLOCKS = [];
for (let i = 0; i < 12; i++) {
  const angle = i * 30; // 0, 30, 60...
  const start = angle + 1.5; // Gap between blocks
  const end = angle + 28.5;
  const cxU = getPos(CX, CY, (OUTER_R + INNER_R) / 2 + 10, angle + 15);
  const cxL = getPos(CX, CY, (INNER_R + PITCH_R) / 2 + 10, angle + 15);

  SEAT_BLOCKS.push({
    id: `U${i + 1}`, cx: cxU.x, cy: cxU.y, tier: 'upper', color: '#a78bfa',
    path: getWedge(CX, CY, INNER_R + 15, OUTER_R, start, end)
  });
  SEAT_BLOCKS.push({
    id: `L${i + 1}`, cx: cxL.x, cy: cxL.y, tier: 'lower', color: '#3b82f6',
    path: getWedge(CX, CY, PITCH_R + 15, INNER_R, start, end)
  });
}

// POIs
const POI_DATA = [
  { id: 'W1', type: 'washroom', a: 15, r: OUTER_R + 15, label: 'Washroom W1', desc: 'North block. 6 stalls.' },
  { id: 'W2', type: 'washroom', a: 105, r: OUTER_R + 15, label: 'Washroom W2', desc: 'East block. 8 stalls.' },
  { id: 'W3', type: 'washroom', a: 195, r: OUTER_R + 15, label: 'Washroom W3', desc: 'South block. 6 stalls.' },
  { id: 'W4', type: 'washroom', a: 285, r: OUTER_R + 15, label: 'Washroom W4', desc: 'West block. 8 stalls.' },

  { id: 'F1', type: 'food', a: 45, r: INNER_R + 5, label: 'Food F1', desc: 'Pizza, Biryani.' },
  { id: 'F2', type: 'food', a: 135, r: INNER_R + 5, label: 'Food F2', desc: 'Burgers, Wraps.' },
  { id: 'F3', type: 'food', a: 225, r: INNER_R + 5, label: 'Food F3', desc: 'Popcorn, Nachos.' },
  { id: 'F4', type: 'food', a: 315, r: INNER_R + 5, label: 'Food F4', desc: 'Full meals.' },

  { id: 'A1', type: 'aid', a: 90, r: GATE_RADIUS - 15, label: 'First Aid A1', desc: 'East gate. Paramedics.' },
  { id: 'A2', type: 'aid', a: 270, r: GATE_RADIUS - 15, label: 'First Aid A2', desc: 'West gate. Wheelchair access.' },
];
const POI = POI_DATA.map(p => ({ ...p, ...getPos(CX, CY, p.r, p.a) }));

const POI_STYLE = {
  washroom: { color: '#38bdf8', bg: '#0ea5e915', border: '#38bdf830', emoji: '🚻' },
  food:     { color: '#fb923c', bg: '#fb923c15', border: '#fb923c30', emoji: '🍔' },
  aid:      { color: '#f87171', bg: '#f8717115', border: '#f8717130', emoji: '🏥' },
};

const FILTERS = [
  { key: 'all', label: 'All', emoji: '🏟️' },
  { key: 'washroom', label: 'Washrooms', emoji: '🚻' },
  { key: 'food', label: 'Food', emoji: '🍔' },
  { key: 'aid', label: 'First Aid', emoji: '🏥' },
];

export default function InStadiumMap({ fanTicket = null }) {
  const { t } = useI18n();
  const [selectedPoi, setSelectedPoi] = useState(null);
  const [selectedBlock, setSelectedBlock] = useState(null);
  const [filter, setFilter] = useState('all');
  const [searchSeat, setSearchSeat] = useState('');
  const [activeRoute, setActiveRoute] = useState(null);

  const handleSearch = useCallback((e) => {
    e.preventDefault();
    const val = searchSeat.toUpperCase().trim();
    const found = SEAT_BLOCKS.find(b => b.id === val);
    if (found) {
      setSelectedBlock(found);
      setSelectedPoi(null);
      setActiveRoute(null);
    }
  }, [searchSeat]);

  const visiblePoi = filter === 'all' ? POI : POI.filter(p => p.type === filter);

  // Identify user's gate
  const userGateId = fanTicket?.gate?.replace('Gate ', '');
  const userStartPin = GATE_PINS.find(g => g.id === userGateId) || GATE_PINS[0];

  const handleGetDirections = (target, type) => {
    const targetCoords = type === 'poi' ? { x: target.x, y: target.y } : { x: target.cx, y: target.cy };
    setActiveRoute({ start: userStartPin, end: targetCoords, color: type === 'poi' ? POI_STYLE[target.type].color : target.color });
  };

  return (
    <div className="flex flex-col gap-4 animate-slide-in-right pb-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-black text-text-primary">{t('inStadiumRadar')}</h2>
          <p className="text-xs text-text-muted">{t('radarSub')}</p>
        </div>
        {fanTicket?.seatCode && (
          <div className="flex items-center gap-1.5 bg-accent-blue/10 border border-accent-blue/25 rounded-xl px-3 py-1.5">
            <Star className="w-3.5 h-3.5 text-accent-blue" />
            <span className="text-xs font-bold text-accent-blue">{t('yourSeat')} {fanTicket.seatCode}</span>
          </div>
        )}
      </div>

      <form onSubmit={handleSearch} className="flex gap-2">
        <input
          type="text"
          value={searchSeat}
          onChange={e => setSearchSeat(e.target.value)}
          placeholder={t('findPlaceholder')}
          className="flex-1 bg-bg-secondary border border-bg-tertiary rounded-xl px-3 py-2 text-sm text-text-primary outline-none focus:border-accent-blue/50 transition-colors placeholder:text-text-muted"
        />
        <button
          type="submit"
          className="bg-accent-blue/20 border border-accent-blue/30 hover:bg-accent-blue/30 text-accent-blue px-4 rounded-xl text-sm font-bold transition-all"
        >
          {t('findBtn')}
        </button>
      </form>

      <div className="flex gap-2 flex-wrap">
        {[
          { key: 'all', label: t('all'), emoji: '🏟️' },
          { key: 'washroom', label: t('washrooms'), emoji: '🚻' },
          { key: 'food', label: t('food'), emoji: '🍔' },
          { key: 'aid', label: t('firstAid'), emoji: '🏥' },
        ].map(f => (
          <button
            key={f.key}
            onClick={() => setFilter(f.key)}
            className={cn(
              'flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border transition-all',
              filter === f.key
                ? 'bg-accent-blue/20 border-accent-blue/40 text-accent-blue'
                : 'bg-bg-secondary border-bg-tertiary text-text-muted hover:text-text-secondary'
            )}
          >
            <span>{f.emoji}</span>{f.label}
          </button>
        ))}
      </div>

      {/* SVG Stadium Map */}
      <div className="relative w-full rounded-2xl overflow-hidden border border-bg-tertiary" style={{ background: '#05080c' }}>
        {/* Glow behind the map */}
        <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', width: '80%', height: '80%', background: 'radial-gradient(circle, rgba(34,197,94,0.05) 0%, transparent 60%)', pointerEvents: 'none' }} />

        <svg viewBox="0 0 700 700" className="w-full" style={{ display: 'block', maxWidth: 600, margin: '0 auto' }}>
          {/* Outer Boundary */}
          <circle cx={CX} cy={CY} r={GATE_RADIUS} fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="2" />

          {/* Grass Circle */}
          <circle cx={CX} cy={CY} r={PITCH_R + 10} fill="#132c16" stroke="#22c55e" strokeOpacity="0.1" strokeWidth="2" />
          <circle cx={CX} cy={CY} r={PITCH_R - 30} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="1.5" strokeDasharray="6 6" />

          {/* Pitch */}
          <g transform={`translate(${CX - 25}, ${CY - 60})`}>
            <rect width="50" height="120" rx="4" fill="#8b6914" />
            <line x1="0" y1="20" x2="50" y2="20" stroke="rgba(255,255,255,0.5)" strokeWidth="1.5" />
            <line x1="0" y1="100" x2="50" y2="100" stroke="rgba(255,255,255,0.5)" strokeWidth="1.5" />
            <text x="25" y="64" textAnchor="middle" fill="rgba(255,255,255,0.5)" fontSize="14" fontFamily="Inter,sans-serif" fontWeight="800" letterSpacing="4">{t('pitch')}</text>
          </g>

          {/* Seat blocks (Curved Wedges) */}
          {SEAT_BLOCKS.map(b => {
            const isSelected = selectedBlock?.id === b.id;
            const dimmed = (selectedBlock || selectedPoi) && !isSelected;
            return (
              <g key={b.id} onClick={() => { setSelectedBlock(isSelected ? null : b); setSelectedPoi(null); setActiveRoute(null); }} style={{ cursor: 'pointer', transition: 'all 0.2s' }}>
                <path
                  d={b.path}
                  fill={b.color}
                  fillOpacity={isSelected ? 0.35 : 0.08}
                  stroke={b.color}
                  strokeOpacity={isSelected ? 1 : 0.25}
                  strokeWidth={isSelected ? 3 : 1.5}
                  style={{ opacity: dimmed ? 0.2 : 1 }}
                />
                <text
                  x={b.cx} y={b.cy + 5} textAnchor="middle"
                  fill={b.color} fillOpacity={isSelected ? 1 : 0.7}
                  fontSize="14" fontFamily="Inter,sans-serif" fontWeight="800"
                  style={{ opacity: dimmed ? 0.1 : 1, pointerEvents: 'none' }}
                >{b.id}</text>
              </g>
            );
          })}

          {/* Gate markers */}
          {GATE_PINS.map(g => (
            <g key={g.id}>
              <circle cx={g.x} cy={g.y} r="16" fill="#f97316" fillOpacity="0.18" stroke="#f97316" strokeWidth="2.5" />
              <text x={g.x} y={g.y + 6} textAnchor="middle" fill="#f97316" fontSize="16" fontFamily="Inter,sans-serif" fontWeight="900">{g.id}</text>
            </g>
          ))}

          {/* POI markers */}
          {visiblePoi.map(p => {
            const s = POI_STYLE[p.type];
            const isActive = selectedPoi?.id === p.id;
            const dimmed = (selectedBlock || selectedPoi) && !isActive;
            return (
              <g key={p.id} onClick={() => { setSelectedPoi(isActive ? null : p); setSelectedBlock(null); setActiveRoute(null); }} style={{ cursor: 'pointer', opacity: dimmed ? 0.3 : 1, transition: 'all 0.2s' }}>
                <circle cx={p.x} cy={p.y} r="16" fill={s.bg} stroke={s.color} strokeWidth={isActive ? 3 : 2} />
                <text x={p.x} y={p.y + 6} textAnchor="middle" fontSize="16" style={{ pointerEvents: 'none' }}>{s.emoji}</text>
              </g>
            );
          })}

          {/* Active Route */}
          {activeRoute && (
            <path
              d={getRoutePath(activeRoute.start, activeRoute.end)}
              fill="none"
              stroke={activeRoute.color}
              strokeWidth="4"
              strokeDasharray="10 10"
              strokeLinecap="round"
              className="animate-dash"
              style={{ filter: `drop-shadow(0 0 6px ${activeRoute.color}A0)` }}
            />
          )}

          {/* User Start Pin (YOU) */}
          {fanTicket && (
            <g transform={`translate(${userStartPin.x}, ${userStartPin.y})`}>
              <circle r="22" fill="#3b82f6" fillOpacity="0.2" className="animate-ping" />
              <circle r="16" fill="#3b82f6" />
              <text y="4" textAnchor="middle" fill="white" fontSize="9" fontWeight="900">YOU</text>
            </g>
          )}

        </svg>

        {/* Legend */}
        <div className="absolute bottom-4 left-4 flex flex-col gap-1.5 bg-bg-primary/85 backdrop-blur rounded-xl p-3 border border-bg-tertiary">
          {[{ color: '#a78bfa', label: t('upperTier') }, { color: '#3b82f6', label: t('lowerTier') }, { color: '#f97316', label: t('gates') }].map(l => (
            <div key={l.label} className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-sm" style={{ background: l.color, opacity: 0.8 }} />
              <span className="text-[11px] font-bold text-text-muted">{l.label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Detail Cards */}
      {selectedPoi && (
        <div className="relative rounded-2xl p-4 border animate-fade-in shadow-xl" style={{ background: POI_STYLE[selectedPoi.type].bg, borderColor: POI_STYLE[selectedPoi.type].border }}>
          <button onClick={() => { setSelectedPoi(null); setActiveRoute(null); }} className="absolute top-3 right-3 text-text-muted hover:text-text-primary"><X className="w-5 h-5" /></button>
          <div className="flex items-start gap-4">
            <span className="text-3xl">{POI_STYLE[selectedPoi.type].emoji}</span>
            <div>
              <p className="font-black text-base text-text-primary">{selectedPoi.label}</p>
              <p className="text-sm text-text-secondary mt-1 leading-relaxed">{selectedPoi.desc}</p>
              <button
                onClick={() => handleGetDirections(selectedPoi, 'poi')}
                className="mt-4 flex items-center gap-1.5 text-sm font-bold px-4 py-2 rounded-xl transition-all active:scale-95"
                style={{ background: `${POI_STYLE[selectedPoi.type].color}25`, color: POI_STYLE[selectedPoi.type].color, border: `1px solid ${POI_STYLE[selectedPoi.type].color}50` }}
              >
                <Navigation className="w-4 h-4" /> {t('getRoute')}
              </button>
            </div>
          </div>
        </div>
      )}

      {selectedBlock && (
        <div className="rounded-2xl p-4 border border-accent-blue/30 bg-accent-blue/5 animate-fade-in shadow-xl">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="w-4 h-4 rounded-md" style={{ background: selectedBlock.color, opacity: 0.9 }} />
              <p className="font-black text-lg text-text-primary">{t('block')} {selectedBlock.id}</p>
              <span className="px-2 py-1 rounded-md text-[10px] font-black uppercase" style={{ background: `${selectedBlock.color}20`, color: selectedBlock.color }}>
                {selectedBlock.tier === 'upper' ? t('upperTier') : t('lowerTier')}
              </span>
            </div>
            <button onClick={() => { setSelectedBlock(null); setActiveRoute(null); }} className="text-text-muted hover:text-text-primary"><X className="w-5 h-5" /></button>
          </div>
          <div className="flex justify-between items-center mb-4">
            <button
              onClick={() => handleGetDirections(selectedBlock, 'block')}
              className="flex items-center gap-2 text-sm font-bold px-4 py-2 rounded-xl bg-accent-blue/20 text-accent-blue border border-accent-blue/30 transition-all active:scale-95"
            >
              <Navigation className="w-4 h-4" /> {t('routeToSeat')}
            </button>
            <span className="text-[11px] font-bold text-text-muted px-3 py-1.5 rounded-lg bg-bg-secondary">
              {t('nearestGate')} Gate {selectedBlock.tier === 'upper' ? 'A' : 'B'}
            </span>
          </div>
          <div className="grid grid-cols-2 gap-3 text-sm">
            {[
              { label: 'Nearest Washroom', val: 'W2 (~40m)' },
              { label: 'Nearest Food', val: 'F2 (~60m)' },
              { label: 'First Aid', val: 'A1 (~80m)' },
            ].map(r => (
              <div key={r.label} className="bg-bg-secondary border border-bg-tertiary rounded-xl p-3">
                <p className="text-text-muted text-[11px] font-bold uppercase tracking-wider mb-1">{r.label}</p>
                <p className="text-text-primary font-black">{r.val}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
