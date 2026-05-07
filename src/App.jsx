import React, { useState, useEffect } from 'react';
import RolePicker from './components/RolePicker';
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

import { LayoutGrid, Map as MapIcon, Bot, MessageSquare, FileText, Heart } from 'lucide-react';
import { cn } from './lib/utils';

export default function App() {
  const { role, setRole, logout } = useRoleSession();
  const [activeTab, setActiveTab] = useState('gates');
  const [isDemoMode, setIsDemoMode] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [selectedGate, setSelectedGate] = useState(null);
  const [showDemoReport, setShowDemoReport] = useState(false);

  const { logs, logIncident } = useIncidentLog();
  const { stats, updateStats } = useSessionStats();
  const { toasts, addToast, removeToast } = useToasts();
  const { posts, addPost, likePost, setPosts } = useCommunityFeed();
  const { messages, isTyping, sendMessage } = useAIAnalysis();

  const handleReceiveSync = (data) => {
    if (data.type === 'EMERGENCY_TOGGLE') {
      setIsEmergency(data.state);
      if (data.state && soundEnabled) {
        addToast({ type: 'error', title: 'EMERGENCY', message: 'Emergency mode activated by Authority.' });
      }
    }
    if (data.type === 'NEW_POST') {
      if (data.post.author !== 'Fan_892') { // Very basic check
        setPosts(prev => [data.post, ...prev]);
      }
    }
  };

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
      if (e.key === 'e' || e.key === 'E') {
        if (role === 'Authority') toggleEmergency();
      }
      if (e.key === 'd' || e.key === 'D') {
        if (role === 'Authority') handleDemoModeChange(!isDemoMode);
      }
      if (e.key === 'Escape') {
        setSelectedGate(null);
        setShowDemoReport(false);
      }
      if (e.key >= '1' && e.key <= '5') {
        const index = parseInt(e.key) - 1;
        const TABS = [
          { id: 'gates' }, { id: 'map' }, { id: 'ai' }, { id: 'feed' },
          ...(role !== 'Fan' ? [{ id: 'logs' }] : [])
        ];
        if (TABS[index]) setActiveTab(TABS[index].id);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [role, isEmergency, toggleEmergency, isDemoMode, handleDemoModeChange]);

  const { gates, demoElapsed } = useCrowdSimulation({
    isDemoMode, setIsDemoMode: handleDemoModeChange, isEmergency, toggleEmergency, logIncident, role
  });

  const { advisories } = useAdvisoryEngine(gates, isEmergency);

  if (!role) {
    return <RolePicker setRole={setRole} />;
  }

  const TABS = [
    { id: 'gates', label: 'Gates', icon: LayoutGrid },
    { id: 'map', label: 'Map', icon: MapIcon },
    { id: 'ai', label: 'AI Intel', icon: Bot },
    { id: 'feed', label: 'Feed', icon: MessageSquare },
    ...(role !== 'Fan' ? [{ id: 'logs', label: 'Logs', icon: FileText }] : [])
  ];

  return (
    <div className="min-h-screen flex flex-col bg-bg-primary text-text-primary overflow-x-hidden pb-20 md:pb-0">
      <Header 
        role={role} onLogout={logout} 
        isDemoMode={isDemoMode} setIsDemoMode={handleDemoModeChange} demoElapsed={demoElapsed}
        isEmergency={isEmergency} toggleEmergency={toggleEmergency}
        soundEnabled={soundEnabled} setSoundEnabled={setSoundEnabled}
      />
      
      <EmergencyBanner isEmergency={isEmergency} />
      <AdvisoryTicker advisories={advisories} />
      <StatsBar gates={gates} advisoriesCount={advisories.length} logsCount={logs.length} />

      {/* Map tab is edge-to-edge — no padding wrapper */}
      {activeTab === 'map' && (
        <div className="flex-1 animate-slide-in-right pb-20">
          <StadiumMap gates={gates} onGateClick={setSelectedGate} isEmergency={isEmergency} />
        </div>
      )}

      <main className={`flex-1 p-3 md:p-6 max-w-7xl mx-auto w-full ${activeTab === 'map' ? 'hidden' : ''}`}>
        {activeTab === 'gates' && (
          <div className="grid grid-cols-2 md:grid-cols-3 gap-2.5 animate-slide-in-right">
            {gates.map(gate => (
              <GateCard key={gate.id} gate={gate} onClick={setSelectedGate} />
            ))}
          </div>
        )}

        {activeTab === 'map' && null}

        {activeTab === 'ai' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-slide-in-right">
            <div className="md:col-span-2">
              <AIAssistantPanel messages={messages} isTyping={isTyping} sendMessage={sendMessage} gates={gates} />
            </div>
            <div>
              <SmartRecommender gates={gates} isEmergency={isEmergency} />
            </div>
          </div>
        )}

        {activeTab === 'feed' && (
          <div className="max-w-2xl mx-auto space-y-4 animate-slide-in-right">
            {role !== 'Authority' && (
              <div className="bg-bg-secondary p-4 rounded-xl border border-bg-tertiary">
                <input 
                  type="text" 
                  placeholder="Share an update..."
                  className="w-full bg-bg-tertiary px-4 py-2 rounded-lg outline-none mb-3"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && e.target.value) {
                      const post = addPost(e.target.value, role + '_' + Math.floor(Math.random()*100), role, 'General');
                      emit({ type: 'NEW_POST', post });
                      e.target.value = '';
                    }
                  }}
                />
                <p className="text-xs text-text-muted">Press Enter to post</p>
              </div>
            )}
            {posts.map(post => (
              <div key={post.id} className="bg-bg-secondary p-4 rounded-xl border border-bg-tertiary">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <div className={cn("w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm", 
                      post.role === 'Fan' ? 'bg-accent-blue/20 text-accent-blue' : 
                      post.role === 'Steward' ? 'bg-accent-green/20 text-accent-green' : 
                      'bg-accent-orange/20 text-accent-orange'
                    )}>
                      {post.author.charAt(0)}
                    </div>
                    <div>
                      <span className="font-bold">{post.author}</span>
                      <span className="text-xs text-text-muted ml-2">{post.role}</span>
                    </div>
                  </div>
                  <span className="text-xs text-text-muted">{new Date(post.timestamp).toLocaleTimeString()}</span>
                </div>
                <p className="mb-3">{post.content}</p>
                <div className="flex items-center gap-4 text-sm text-text-muted">
                  <button onClick={() => likePost(post.id)} className="flex items-center gap-1 hover:text-accent-red transition-colors">
                    <Heart className="w-4 h-4" /> {post.likes}
                  </button>
                  <span className="bg-bg-tertiary px-2 py-0.5 rounded">Gate {post.gate}</span>
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'logs' && role !== 'Fan' && (
          <div className="animate-slide-in-right h-full">
            <IncidentLog logs={logs} />
          </div>
        )}
      </main>

      {/* Mobile Bottom Navigation */}
      <nav
        className="fixed bottom-0 left-0 w-full md:hidden flex justify-around"
        style={{
          background: 'rgba(10,15,24,0.97)',
          backdropFilter: 'blur(20px)',
          borderTop: `1px solid ${role === 'Fan' ? 'rgba(59,130,246,0.25)' : role === 'Steward' ? 'rgba(34,197,94,0.25)' : 'rgba(249,115,22,0.25)'}`,
          paddingBottom: 'env(safe-area-inset-bottom, 8px)',
        }}
      >
        {TABS.map(tab => {
          const isActive = activeTab === tab.id;
          const activeColor = role === 'Fan' ? '#3b82f6' : role === 'Steward' ? '#22c55e' : '#f97316';
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className="flex flex-col items-center py-2 px-3 flex-1 transition-all"
              style={{ color: isActive ? activeColor : 'rgba(255,255,255,0.3)' }}
            >
              <div
                className="w-8 h-8 rounded-xl flex items-center justify-center mb-0.5 transition-all"
                style={{ background: isActive ? `${activeColor}18` : 'transparent' }}
              >
                <tab.icon className="w-5 h-5" />
              </div>
              <span
                className="text-[9px] font-bold uppercase tracking-wider"
                style={{ color: isActive ? activeColor : 'rgba(255,255,255,0.25)' }}
              >
                {tab.label}
              </span>
            </button>
          );
        })}
      </nav>

      {/* Desktop Sidebar / Tabs equivalent logic could go here, but prompt specifies top header and we added mobile nav. We can put tabs below header on desktop. */}
      <div className="hidden md:flex fixed left-4 top-1/2 -translate-y-1/2 flex-col gap-4 bg-bg-secondary/80 backdrop-blur-md p-3 rounded-2xl border border-bg-tertiary shadow-xl">
        {TABS.map(tab => (
          <button 
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={cn(
              "p-3 rounded-xl transition-all duration-300 relative group",
              activeTab === tab.id ? 
                (role === 'Fan' ? 'bg-accent-blue text-white shadow-[0_0_15px_rgba(59,130,246,0.5)]' : 
                 role === 'Steward' ? 'bg-accent-green text-white shadow-[0_0_15px_rgba(34,197,94,0.5)]' : 
                 'bg-accent-orange text-white shadow-[0_0_15px_rgba(249,115,22,0.5)]') 
                : "text-text-muted hover:bg-bg-tertiary hover:text-text-primary"
            )}
            title={tab.label}
          >
            <tab.icon className="w-6 h-6" />
            <span className="absolute left-full ml-4 px-2 py-1 bg-bg-tertiary text-text-primary rounded text-sm opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity whitespace-nowrap">
              {tab.label}
            </span>
          </button>
        ))}
      </div>

      <ToastContainer toasts={toasts} removeToast={removeToast} />
      <GateDetailModal gate={selectedGate} onClose={() => setSelectedGate(null)} />
      {showDemoReport && <PostDemoReport stats={stats} logs={logs} onClose={() => setShowDemoReport(false)} />}
    </div>
  );
}
