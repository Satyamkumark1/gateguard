import React, { useState, useEffect } from 'react';
import { Download, X, Smartphone } from 'lucide-react';

export default function PWAInstallBanner() {
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [show, setShow] = useState(false);
  const [installed, setInstalled] = useState(false);

  useEffect(() => {
    // Check if already installed
    if (window.matchMedia('(display-mode: standalone)').matches) return;
    if (sessionStorage.getItem('pwa_banner_dismissed')) return;

    const handler = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setTimeout(() => setShow(true), 3000); // Show after 3s
    };

    window.addEventListener('beforeinstallprompt', handler);
    window.addEventListener('appinstalled', () => {
      setInstalled(true);
      setShow(false);
    });

    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  async function install() {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') setInstalled(true);
    setDeferredPrompt(null);
    setShow(false);
  }

  function dismiss() {
    sessionStorage.setItem('pwa_banner_dismissed', '1');
    setShow(false);
  }

  if (!show && !installed) return null;

  if (installed) {
    return (
      <div
        className="fixed top-20 left-1/2 -translate-x-1/2 z-[800] flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold shadow-xl"
        style={{ background: 'rgba(34,197,94,0.15)', border: '1px solid rgba(34,197,94,0.4)', color: '#22c55e', backdropFilter: 'blur(12px)' }}
      >
        <Smartphone className="w-4 h-4" /> App Installed! ✓
      </div>
    );
  }

  return (
    <div
      className="fixed bottom-24 left-3 right-3 z-[800] rounded-2xl p-3.5 flex items-center gap-3 shadow-2xl"
      style={{ background: 'rgba(15,22,35,0.97)', border: '1px solid rgba(59,130,246,0.3)', backdropFilter: 'blur(20px)' }}
    >
      <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 text-xl"
        style={{ background: 'linear-gradient(135deg, #1e3a5f, #0f1e35)', border: '1px solid rgba(59,130,246,0.3)' }}>
        🏟️
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-xs font-bold text-white">Install GateGuard</p>
        <p className="text-[10px] text-text-muted">Works offline • Add to home screen</p>
      </div>
      <button
        onClick={install}
        className="flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold flex-shrink-0"
        style={{ background: '#3b82f6', color: 'white' }}
      >
        <Download className="w-3 h-3" /> Install
      </button>
      <button onClick={dismiss} className="p-1 rounded-lg flex-shrink-0" style={{ color: 'rgba(255,255,255,0.3)' }}>
        <X className="w-4 h-4" />
      </button>
    </div>
  );
}
