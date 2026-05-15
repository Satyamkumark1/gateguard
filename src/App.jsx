import React, { useState, useEffect, useCallback } from 'react';
import RolePicker from './components/RolePicker';
import FanTicketLogin from './components/FanTicketLogin';
import Header from './components/Header';
import StatsBar from './components/StatsBar';
import GateCard from './components/GateCard';
import GateDetailModal from './components/GateDetailModal';
import AdvisoryTicker from './components/AdvisoryTicker';
import ToastContainer from './components/ToastContainer';
import StadiumMap from './components/StadiumMap';
import AIAssistantPanel from './components/AIAssistantPanel';
import SmartRecommender from './components/SmartRecommender';
import EmergencyBanner from './components/EmergencyBanner';
import IncidentLog from './components/IncidentLog';
import PostDemoReport from './components/PostDemoReport';
import SOSButton from './components/SOSButton';
import MultiTabLauncher from './components/MultiTabLauncher';
import PWAInstallBanner from './components/PWAInstallBanner';
import InStadiumMap from './components/InStadiumMap';
import FoodOrdering from './components/FoodOrdering';

import { useRoleSession } from './hooks/useRoleSession';
import { useBroadcastSync } from './hooks/useBroadcastSync';
import { useEmergencyMode } from './hooks/useEmergencyMode';
import { useCrowdSimulation } from './hooks/useCrowdSimulation';
import { useAdvisoryEngine } from './hooks/useAdvisoryEngine';
import { useCommunityFeed } from './hooks/useCommunityFeed';
import { useAIAnalysis } from './hooks/useAIAnalysis';
import { useSessionStats } from './hooks/useSessionStats';
import { useIncidentLog } from './hooks/useIncidentLog';
import { useToasts } from './hooks/useToasts';
import { useI18n } from './hooks/useI18n';

import { LayoutGrid, Map as MapIcon, Bot, MessageSquare, FileText, Heart, MapPinned, UtensilsCrossed } from 'lucide-react';
import { cn } from './lib/utils';

export default function App() {
  const { role, setRole, fanTicket, login, logout } = useRoleSession();
  const { lang, setLang, t, LANGUAGES } = useI18n();
  const [activeTab, setActiveTab] = useState('gates');
  const [isDemoMode, setIsDemoMode] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [selectedGate, setSelectedGate] = useState(null);
  const [showDemoReport, setShowDemoReport] = useState(false);
  const [showMultiTab, setShowMultiTab] = useState(false);

  const { logs, logIncident } = useIncidentLog();
  const { stats, updateStats } = useSessionStats();
  const { toasts, addToast, removeToast } = useToasts();
  const { posts, addPost, likePost, setPosts } = useCommunityFeed();
  const { messages, isTyping, sendMessage } = useAIAnalysis();

  // Auto-role from URL param (for multi-tab launcher)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const autoRole = params.get('autoRole');
    if (autoRole && ['Fan', 'Steward', 'Authority'].includes(autoRole)) {
      setRole(autoRole);
    }
  }, [setRole]);

  const handleReceiveSync = useCallback((data) => {
    if (data.type === 'EMERGENCY_TOGGLE') {
      setIsEmergency(data.state);
      if (data.state && soundEnabled) {
        addToast({ type: 'error', title: 'EMERGENCY', message: 'Emergency mode activated by Authority.' });
      }
    }
    if (data.type === 'NEW_POST') {
      setPosts(prev => [data.post, ...prev]);
    }
    if (data.type === 'SOS_ALERT') {
      addToast({ type: 'error', title: '🆘 SOS ALERT', message: data.message });
      logIncident && logIncident({ type: 'sos', message: data.message, severity: 'emergency', gate: data.gate });
    }
  }, [soundEnabled]);

  const { emit } = useBroadcastSync({ role, onReceive: handleReceiveSync });
  const { isEmergency, toggleEmergency, setIsEmergency } = useEmergencyMode(emit);

  const handleDemoModeChange = (val) => {
    setIsDemoMode(val);
    if (!val && stats.emergenciesTriggered > 0) {
      setShowDemoReport(true);
    }
  };

  useEffect(() => {
    if (isEmergency) updateStats({ emergenciesTriggered: stats.emergenciesTriggered + 1 });
  }, [isEmergency]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
      if (e.key === 'e' || e.key === 'E') { if (role === 'Authority') toggleEmergency(); }
      if (e.key === 'd' || e.key === 'D') { if (role === 'Authority') handleDemoModeChange(!isDemoMode); }
      if (e.key === 'm' || e.key === 'M') { if (role === 'Authority') setShowMultiTab(true); }
      if (e.key === 'l' || e.key === 'L') toggleLang();
      if (e.key === 'Escape') { setSelectedGate(null); setShowDemoReport(false); setShowMultiTab(false); }
      if (e.key >= '1' && e.key <= '5') {
        const TABS = [
          { id: 'gates' }, { id: 'map' }, { id: 'ai' }, { id: 'feed' },
          ...(role !== 'Fan' ? [{ id: 'logs' }] : [])
        ];
        if (TABS[parseInt(e.key) - 1]) setActiveTab(TABS[parseInt(e.key) - 1].id);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [role, isEmergency, toggleEmergency, isDemoMode, handleDemoModeChange, setLang]);

  const { gates, demoElapsed } = useCrowdSimulation({
    isDemoMode, setIsDemoMode: handleDemoModeChange, isEmergency, toggleEmergency, logIncident, role
  });

  const { advisories } = useAdvisoryEngine(gates, isEmergency);

  // Handle SOS from fan/steward
  const handleSOS = useCallback((data) => {
    logIncident && logIncident(data);
    emit({ type: 'SOS_ALERT', message: data.message, gate: data.gate });
    addToast({ type: 'error', title: '🆘 SOS', message: data.message });
  }, [logIncident, emit, addToast]);

  if (!role) {
    return <FanTicketLogin onLogin={login} />;
  }

  const TABS = [
    { id: 'gates',  label: t('gates'), icon: LayoutGrid },
    { id: 'map',    label: t('map'),   icon: MapIcon },
    { id: 'inside', label: t('inside') || 'Inside', icon: MapPinned },
    { id: 'food',   label: t('food') || 'Food',     icon: UtensilsCrossed },
    { id: 'ai',     label: t('ai'),    icon: Bot },
    { id: 'feed',   label: t('feed'),  icon: MessageSquare },
    ...(role !== 'Fan' ? [{ id: 'logs', label: t('logs'), icon: FileText }] : []),
  ];

  return (
    <div className="min-h-screen flex flex-col bg-bg-primary text-text-primary overflow-x-hidden pb-20 md:pb-0">
      <Header
        role={role} onLogout={logout}
        isDemoMode={isDemoMode} setIsDemoMode={handleDemoModeChange} demoElapsed={demoElapsed}
        isEmergency={isEmergency} toggleEmergency={toggleEmergency}
        soundEnabled={soundEnabled} setSoundEnabled={setSoundEnabled}
        lang={lang} setLang={setLang} LANGUAGES={LANGUAGES}
        onOpenMultiTab={() => setShowMultiTab(true)}
      />

      <EmergencyBanner isEmergency={isEmergency} />
      <AdvisoryTicker advisories={advisories} />
      <StatsBar gates={gates} advisoriesCount={advisories.length} logsCount={logs.length} />

      {/* Map: full-width, no padding */}
      {activeTab === 'map' && (
        <div className="flex-1 animate-slide-in-right">
          <StadiumMap gates={gates} onGateClick={setSelectedGate} isEmergency={isEmergency} lang={lang} />
        </div>
      )}

      <main className={cn('flex-1 p-3 md:p-6 max-w-7xl mx-auto w-full', activeTab === 'map' && 'hidden')}>
        {activeTab === 'gates' && (
          <div className="grid grid-cols-2 md:grid-cols-3 gap-2.5 animate-slide-in-right">
            {gates.map(gate => (
              <GateCard key={gate.id} gate={gate} onClick={setSelectedGate} />
            ))}
          </div>
        )}

        {activeTab === 'inside' && (
          <div className="animate-slide-in-right">
            <InStadiumMap fanTicket={fanTicket} />
          </div>
        )}

        {activeTab === 'food' && (
          <div className="animate-slide-in-right">
            <FoodOrdering seatNumber={fanTicket?.seatCode} />
          </div>
        )}

        {activeTab === 'ai' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 animate-slide-in-right">
            <div className="md:col-span-2">
              <AIAssistantPanel messages={messages} isTyping={isTyping} sendMessage={sendMessage} gates={gates} />
            </div>
            <div>
              <SmartRecommender gates={gates} isEmergency={isEmergency} />
            </div>
          </div>
        )}

        {activeTab === 'feed' && (
          <div className="max-w-2xl mx-auto space-y-3 animate-slide-in-right">
            {role !== 'Authority' && (
              <div className="bg-bg-secondary p-3 rounded-xl border border-bg-tertiary">
                <input
                  type="text"
                  placeholder={lang === 'hi' ? 'अपडेट साझा करें...' : 'Share an update...'}
                  className="w-full bg-bg-tertiary px-3 py-2 rounded-lg outline-none mb-2 text-sm"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && e.target.value) {
                      const post = addPost(e.target.value, role + '_' + Math.floor(Math.random() * 100), role, 'General');
                      emit({ type: 'NEW_POST', post });
                      e.target.value = '';
                    }
                  }}
                />
                <p className="text-xs text-text-muted">{lang === 'hi' ? 'पोस्ट करने के लिए Enter दबाएं' : 'Press Enter to post'}</p>
              </div>
            )}
            {posts.map(post => (
              <div key={post.id} className="bg-bg-secondary p-3.5 rounded-xl border border-bg-tertiary">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <div className={cn('w-7 h-7 rounded-full flex items-center justify-center font-bold text-xs',
                      post.role === 'Fan' ? 'bg-accent-blue/20 text-accent-blue' :
                      post.role === 'Steward' ? 'bg-accent-green/20 text-accent-green' :
                      'bg-accent-orange/20 text-accent-orange')}>
                      {post.author.charAt(0)}
                    </div>
                    <div>
                      <span className="font-bold text-sm">{post.author}</span>
                      <span className="text-[10px] text-text-muted ml-2">{post.role}</span>
                    </div>
                  </div>
                  <span className="text-[10px] text-text-muted">{new Date(post.timestamp).toLocaleTimeString()}</span>
                </div>
                <p className="text-sm mb-2.5 text-text-secondary">{post.content}</p>
                <div className="flex items-center gap-4 text-xs text-text-muted">
                  <button onClick={() => likePost(post.id)} className="flex items-center gap-1 hover:text-accent-red transition-colors">
                    <Heart className="w-3.5 h-3.5" /> {post.likes}
                  </button>
                  <span className="bg-bg-tertiary px-2 py-0.5 rounded text-[10px]">Gate {post.gate}</span>
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'logs' && role !== 'Fan' && (
          <div className="animate-slide-in-right">
            <IncidentLog logs={logs} />
          </div>
        )}
      </main>

      {/* Mobile Bottom Navigation */}
      <nav
        className="fixed bottom-0 left-0 w-full md:hidden flex overflow-x-auto hide-scrollbar"
        style={{
          background: 'rgba(8,12,18,0.97)',
          backdropFilter: 'blur(20px)',
          borderTop: `1px solid ${role === 'Fan' ? 'rgba(59,130,246,0.2)' : role === 'Steward' ? 'rgba(34,197,94,0.2)' : 'rgba(249,115,22,0.2)'}`,
          paddingBottom: 'env(safe-area-inset-bottom, 6px)',
          WebkitOverflowScrolling: 'touch',
        }}
      >
        {TABS.map(tab => {
          const isActive = activeTab === tab.id;
          const activeColor = role === 'Fan' ? '#3b82f6' : role === 'Steward' ? '#22c55e' : '#f97316';
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className="flex flex-col items-center justify-center py-2 min-w-[60px] flex-1 transition-all"
              style={{ color: isActive ? activeColor : 'rgba(255,255,255,0.3)' }}
            >
              <div
                className="w-8 h-8 rounded-full flex items-center justify-center mb-0.5 transition-all"
                style={{ background: isActive ? `${activeColor}18` : 'transparent' }}
              >
                <tab.icon className="w-4.5 h-4.5" style={{ width: isActive ? 20 : 18, height: isActive ? 20 : 18 }} />
              </div>
              {isActive && (
                <span className="text-[9px] font-bold tracking-wide" style={{ color: activeColor }}>
                  {tab.label}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Desktop Sidebar */}
      <div className="hidden md:flex fixed left-4 top-1/2 -translate-y-1/2 flex-col gap-3 bg-bg-secondary/80 backdrop-blur-md p-3 rounded-2xl border border-bg-tertiary shadow-xl">
        {TABS.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={cn('p-3 rounded-xl transition-all duration-300 relative group',
              activeTab === tab.id
                ? (role === 'Fan' ? 'bg-accent-blue text-white' : role === 'Steward' ? 'bg-accent-green text-white' : 'bg-accent-orange text-white')
                : 'text-text-muted hover:bg-bg-tertiary hover:text-text-primary')}
            title={tab.label}
          >
            <tab.icon className="w-5 h-5" />
            <span className="absolute left-full ml-3 px-2 py-1 bg-bg-tertiary text-text-primary rounded text-xs opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity whitespace-nowrap">
              {tab.label}
            </span>
          </button>
        ))}
      </div>

      {/* SOS Floating Button (Fan + Steward) */}
      <SOSButton role={role} gates={gates} onSOS={handleSOS} />

      {/* Multi-tab launcher modal */}
      <MultiTabLauncher isOpen={showMultiTab} onClose={() => setShowMultiTab(false)} />

      {/* PWA install banner */}
      <PWAInstallBanner />

      <ToastContainer toasts={toasts} removeToast={removeToast} />
      <GateDetailModal gate={selectedGate} onClose={() => setSelectedGate(null)} />
      {showDemoReport && <PostDemoReport stats={stats} logs={logs} onClose={() => setShowDemoReport(false)} />}
    </div>
  );
}
