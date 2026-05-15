import React, { useState } from 'react';
import { AlertOctagon, X, CheckCircle } from 'lucide-react';

export default function SOSButton({ role, currentGate, gates, onSOS }) {
  const [state, setState] = useState('idle'); // idle | confirm | sent

  if (role !== 'Fan' && role !== 'Steward') return null;

  function handleSOS() {
    if (state === 'idle') {
      setState('confirm');
      return;
    }
    if (state === 'confirm') {
      // Find nearest crowded gate or use provided gate
      const worst = [...(gates || [])].sort((a, b) => b.crowd - a.crowd)[0];
      const location = currentGate || worst?.id || 'Unknown';
      onSOS && onSOS({
        type: 'sos',
        message: `🆘 SOS from ${role} near Gate ${location} — Immediate assistance required`,
        severity: 'emergency',
        gate: location,
        timestamp: Date.now(),
      });
      setState('sent');
      // Speak
      try {
        const u = new SpeechSynthesisUtterance(`SOS alert sent. Help is on the way. Please stay calm near Gate ${location}.`);
        u.rate = 0.9;
        window.speechSynthesis.speak(u);
      } catch (_) {}
      setTimeout(() => setState('idle'), 5000);
    }
  }

  function cancel() { setState('idle'); }

  if (state === 'sent') {
    return (
      <div
        className="fixed bottom-24 left-1/2 -translate-x-1/2 z-50 flex items-center gap-3 px-5 py-3 rounded-2xl shadow-2xl"
        style={{ background: 'rgba(34,197,94,0.15)', border: '1.5px solid rgba(34,197,94,0.4)', backdropFilter: 'blur(16px)' }}
      >
        <CheckCircle className="w-5 h-5 text-green-400" />
        <div>
          <p className="text-sm font-bold text-green-300">SOS Sent — Help Coming!</p>
          <p className="text-xs text-green-400/70">Stewards have been alerted</p>
        </div>
      </div>
    );
  }

  if (state === 'confirm') {
    return (
      <div
        className="fixed bottom-24 left-1/2 -translate-x-1/2 z-50 w-72 p-4 rounded-2xl shadow-2xl"
        style={{ background: 'rgba(10,15,24,0.98)', border: '2px solid rgba(239,68,68,0.5)', backdropFilter: 'blur(20px)' }}
      >
        <div className="flex items-center gap-2 mb-3">
          <AlertOctagon className="w-5 h-5 text-red-400" />
          <p className="font-bold text-sm text-red-300">Confirm Emergency SOS?</p>
        </div>
        <p className="text-xs text-text-muted mb-4">This will alert all stewards and authority staff immediately.</p>
        <div className="flex gap-2">
          <button onClick={handleSOS} className="flex-1 py-2 rounded-xl font-bold text-sm text-white" style={{ background: '#ef4444' }}>
            🆘 SEND SOS
          </button>
          <button onClick={cancel} className="px-4 py-2 rounded-xl text-sm text-text-muted" style={{ background: 'rgba(255,255,255,0.06)' }}>
            Cancel
          </button>
        </div>
      </div>
    );
  }

  // Idle state — floating SOS button
  return (
    <button
      onClick={handleSOS}
      className="fixed z-50 flex items-center gap-2 px-4 py-2.5 rounded-2xl font-black text-sm shadow-2xl"
      style={{
        bottom: 88,
        right: 16,
        background: 'linear-gradient(135deg, #ef4444, #dc2626)',
        color: 'white',
        boxShadow: '0 4px 24px rgba(239,68,68,0.5)',
        border: '1.5px solid rgba(255,100,100,0.4)',
      }}
    >
      <AlertOctagon className="w-4 h-4" />
      SOS
    </button>
  );
}
