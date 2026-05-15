import React, { useEffect, useRef, useCallback } from 'react';

// Gate positions (same as SVG map, normalized 0-1)
const GATE_ANGLES = { A: -90, B: -30, C: 30, D: 90, E: 150, F: 210 };

const STATUS_COLORS = {
  OPEN:     [34, 197, 94],
  BUSY:     [250, 204, 21],
  CROWDED:  [249, 115, 22],
  CRITICAL: [239, 68,  68],
};

function degToRad(d) { return d * Math.PI / 180; }

export default function CanvasHeatmap({ gates, isEmergency, onGateClick }) {
  const canvasRef = useRef(null);
  const animRef = useRef(null);
  const timeRef = useRef(0);

  const draw = useCallback((canvas, timestamp) => {
    const ctx = canvas.getContext('2d');
    const W = canvas.width;
    const H = canvas.height;
    const cx = W / 2;
    const cy = H / 2;
    const R = Math.min(W, H) * 0.28; // Reduced stadium ring radius to fit labels
    const gateR = R + Math.min(W, H) * 0.13; // Gate positions (outside ring)

    ctx.clearRect(0, 0, W, H);
    timeRef.current = timestamp;
    const t = timestamp / 1000;

    // ── Background ──────────────────────────────────────────
    ctx.fillStyle = '#080c12';
    ctx.fillRect(0, 0, W, H);

    // ── Heatmap blobs per gate ────────────────────────────
    gates.forEach(gate => {
      const angleDeg = GATE_ANGLES[gate.id] ?? 0;
      const rad = degToRad(angleDeg);
      const gx = cx + gateR * Math.cos(rad);
      const gy = cy + gateR * Math.sin(rad);
      const [r, g, b] = STATUS_COLORS[gate.status] ?? STATUS_COLORS.OPEN;

      // Pulsing halo radius
      const pulse = 1 + 0.08 * Math.sin(t * 2 + angleDeg * 0.05);
      const blobR = (gate.crowd / 100) * 55 * pulse + 20;

      const grad = ctx.createRadialGradient(gx, gy, 0, gx, gy, blobR);
      grad.addColorStop(0, `rgba(${r},${g},${b},${0.35 * pulse})`);
      grad.addColorStop(0.5, `rgba(${r},${g},${b},0.12)`);
      grad.addColorStop(1, `rgba(${r},${g},${b},0)`);

      ctx.beginPath();
      ctx.arc(gx, gy, blobR, 0, Math.PI * 2);
      ctx.fillStyle = grad;
      ctx.fill();
    });

    // ── Stadium outer ring ────────────────────────────────
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255,255,255,0.1)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Stadium fill (subtle)
    const stadGrad = ctx.createRadialGradient(cx, cy, 0, cx, cy, R);
    stadGrad.addColorStop(0, 'rgba(15,22,35,0.7)');
    stadGrad.addColorStop(1, 'rgba(8,12,18,0.5)');
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, Math.PI * 2);
    ctx.fillStyle = stadGrad;
    ctx.fill();

    // ── Outfield circle ───────────────────────────────────
    const orfR = R * 0.7;
    ctx.beginPath();
    ctx.arc(cx, cy, orfR, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255,255,255,0.06)';
    ctx.lineWidth = 1;
    ctx.stroke();
    const orfGrad = ctx.createRadialGradient(cx, cy, 0, cx, cy, orfR);
    orfGrad.addColorStop(0, 'rgba(26,51,32,0.6)');
    orfGrad.addColorStop(1, 'rgba(14,31,20,0.4)');
    ctx.beginPath();
    ctx.arc(cx, cy, orfR, 0, Math.PI * 2);
    ctx.fillStyle = orfGrad;
    ctx.fill();

    // ── Cricket pitch ──────────────────────────────────────
    const pw = R * 0.22;
    const ph = R * 0.44;
    const px = cx - pw / 2;
    const py = cy - ph / 2;
    ctx.beginPath();
    ctx.roundRect(px, py, pw, ph, 4);
    ctx.fillStyle = 'rgba(139, 105, 20, 0.85)';
    ctx.fill();
    // Crease lines
    ctx.strokeStyle = 'rgba(255,255,255,0.45)';
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(px, py + ph * 0.3); ctx.lineTo(px + pw, py + ph * 0.3);
    ctx.moveTo(px, py + ph * 0.7); ctx.lineTo(px + pw, py + ph * 0.7);
    ctx.stroke();

    // ── Gate markers ──────────────────────────────────────
    gates.forEach(gate => {
      const angleDeg = GATE_ANGLES[gate.id] ?? 0;
      const rad = degToRad(angleDeg);
      const gx = cx + gateR * Math.cos(rad);
      const gy = cy + gateR * Math.sin(rad);
      const [r, g, b] = STATUS_COLORS[gate.status] ?? STATUS_COLORS.OPEN;
      const isEmgBlock = isEmergency && gate.id !== 'A' && gate.id !== 'D';

      ctx.globalAlpha = isEmgBlock ? 0.35 : 1;

      // Outer pulse ring for CRITICAL
      if (gate.status === 'CRITICAL') {
        const pulse = 0.5 + 0.5 * Math.abs(Math.sin(t * 3));
        ctx.beginPath();
        ctx.arc(gx, gy, 16 + pulse * 4, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(${r},${g},${b},${0.8 * pulse})`;
        ctx.lineWidth = 2;
        ctx.stroke();
      }

      // Glow
      const glow = ctx.createRadialGradient(gx, gy, 0, gx, gy, 18);
      glow.addColorStop(0, `rgba(${r},${g},${b},0.6)`);
      glow.addColorStop(1, `rgba(${r},${g},${b},0)`);
      ctx.beginPath();
      ctx.arc(gx, gy, 18, 0, Math.PI * 2);
      ctx.fillStyle = glow;
      ctx.fill();

      // Filled circle
      ctx.beginPath();
      ctx.arc(gx, gy, 11, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${r},${g},${b},0.9)`;
      ctx.fill();

      // Gate letter
      ctx.fillStyle = 'rgba(0,0,0,0.85)';
      ctx.font = `bold ${Math.max(12, Math.round(R * 0.12))}px system-ui, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(gate.id, gx, gy);

      // "Gate X" label outside
      const labelDist = gateR + 14;
      const lx = cx + labelDist * Math.cos(rad);
      const ly = cy + labelDist * Math.sin(rad);
      ctx.fillStyle = 'rgba(255,255,255,0.75)';
      ctx.font = `600 ${Math.max(10, Math.round(R * 0.09))}px system-ui, sans-serif`;
      ctx.fillText(`Gate ${gate.id}`, lx, ly);

      ctx.globalAlpha = 1;
    });

    // ── Center text ────────────────────────────────────────
    ctx.fillStyle = 'rgba(255,255,255,0.3)';
    ctx.font = `bold ${Math.max(10, Math.round(R * 0.12))}px system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('SVNS STADIUM', cx, cy - R * 0.08);
    ctx.fillStyle = 'rgba(255,255,255,0.18)';
    ctx.font = `${Math.max(8, Math.round(R * 0.08))}px system-ui, sans-serif`;
    ctx.fillText('RAIPUR • IPL 2026', cx, cy + R * 0.08);

  }, [gates, isEmergency]);

  // Animation loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    function setSize() {
      const parent = canvas.parentElement;
      const size = Math.min(parent.offsetWidth, 340);
      canvas.width = size;
      canvas.height = size;
    }

    setSize();
    const observer = new ResizeObserver(setSize);
    observer.observe(canvas.parentElement);

    function frame(ts) {
      draw(canvas, ts);
      animRef.current = requestAnimationFrame(frame);
    }
    animRef.current = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(animRef.current);
      observer.disconnect();
    };
  }, [draw]);

  // Click detection
  function handleClick(e) {
    const canvas = canvasRef.current;
    if (!canvas || !onGateClick) return;
    const rect = canvas.getBoundingClientRect();
    const mx = (e.clientX - rect.left) * (canvas.width / rect.width);
    const my = (e.clientY - rect.top) * (canvas.height / rect.height);
    const cx = canvas.width / 2;
    const cy = canvas.height / 2;
    const R = Math.min(canvas.width, canvas.height) * 0.38;
    const gateR = R + Math.min(canvas.width, canvas.height) * 0.13;

    for (const gate of gates) {
      const angleDeg = GATE_ANGLES[gate.id] ?? 0;
      const rad = degToRad(angleDeg);
      const gx = cx + gateR * Math.cos(rad);
      const gy = cy + gateR * Math.sin(rad);
      const dist = Math.sqrt((mx - gx) ** 2 + (my - gy) ** 2);
      if (dist < 22) { onGateClick(gate); return; }
    }
  }

  return (
    <canvas
      ref={canvasRef}
      onClick={handleClick}
      style={{ display: 'block', cursor: 'pointer', borderRadius: 12 }}
    />
  );
}
