import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Send, Bot, User, Zap, ChevronRight } from 'lucide-react';
import { cn } from '../lib/utils';
import VoiceMicButton from './VoiceMicButton';

const QUICK_PROMPTS = [
  '🏆 Best gate?',
  '⏱️ Wait times',
  '📊 Overview',
  '🚨 Any critical?',
  '🌐 कौन सा गेट?',
];

function parseMarkdown(text) {
  return text
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\n/g, '<br/>');
}

function ConfidenceBadge({ confidence, risk }) {
  if (!confidence) return null;
  return (
    <div className="flex items-center gap-2 mt-2 flex-wrap">
      {/* Confidence meter */}
      <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-full" style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)' }}>
        <Zap className="w-2.5 h-2.5" style={{ color: confidence >= 90 ? '#22c55e' : confidence >= 80 ? '#facc15' : '#f97316' }} />
        <span className="text-[9px] font-bold" style={{ color: confidence >= 90 ? '#22c55e' : '#facc15' }}>
          {confidence}% confidence
        </span>
        <div className="w-12 h-1 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.08)' }}>
          <div className="h-full rounded-full" style={{ width: `${confidence}%`, background: confidence >= 90 ? '#22c55e' : confidence >= 80 ? '#facc15' : '#f97316' }} />
        </div>
      </div>
      {/* Risk tier */}
      {risk && (
        <span className="text-[9px] font-bold px-2 py-0.5 rounded-full" style={{ background: risk.bg, color: risk.color, border: `1px solid ${risk.color}30` }}>
          {risk.label}
        </span>
      )}
    </div>
  );
}

export default function AIAssistantPanel({ messages, isTyping, sendMessage, gates }) {
  const [input, setInput] = useState('');
  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!input.trim() || isTyping) return;
    sendMessage(input, gates);
    setInput('');
  };

  const handleVoice = useCallback((transcript) => {
    if (transcript.trim()) {
      sendMessage(transcript, gates);
    }
  }, [sendMessage, gates]);

  return (
    <div className="bg-bg-secondary border border-bg-tertiary rounded-xl flex flex-col" style={{ height: 'calc(100vh - 240px)', minHeight: 380 }}>
      {/* Header */}
      <div className="p-3 border-b border-bg-tertiary flex items-center gap-3">
        <div
          className="w-9 h-9 rounded-xl flex items-center justify-center"
          style={{ background: 'linear-gradient(135deg, rgba(249,115,22,0.2), rgba(59,130,246,0.15))', border: '1px solid rgba(249,115,22,0.3)' }}
        >
          <Bot className="w-5 h-5" style={{ color: '#f97316' }} />
        </div>
        <div>
          <p className="text-sm font-bold">GateGuard AI</p>
          <div className="flex items-center gap-1">
            <div className="w-1.5 h-1.5 rounded-full bg-green-400" style={{ animation: 'pulse-glow 1.5s infinite' }} />
            <span className="text-[10px] text-green-400">Live • Real-time analysis</span>
          </div>
        </div>
        <div className="ml-auto">
          <VoiceMicButton onCommand={handleVoice} />
        </div>
      </div>

      {/* Quick prompts */}
      <div className="px-3 py-2 border-b border-bg-tertiary flex gap-1.5 overflow-x-auto">
        {QUICK_PROMPTS.map(p => (
          <button
            key={p}
            onClick={() => sendMessage(p, gates)}
            disabled={isTyping}
            className="flex-shrink-0 px-2.5 py-1 rounded-full text-[10px] font-semibold transition-all"
            style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)', color: '#94a3b8', whiteSpace: 'nowrap' }}
          >
            {p}
          </button>
        ))}
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-3 space-y-3">
        {messages.map((msg, i) => (
          <div key={i} className={cn('flex gap-2 max-w-[90%]', msg.role === 'user' ? 'ml-auto flex-row-reverse' : '')}>
            <div className={cn('w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0', msg.role === 'user' ? 'bg-bg-tertiary' : 'bg-orange-500/20')}>
              {msg.role === 'user'
                ? <User className="w-3.5 h-3.5 text-text-secondary" />
                : <Bot className="w-3.5 h-3.5" style={{ color: '#f97316' }} />}
            </div>
            <div>
              <div
                className={cn('p-2.5 rounded-2xl text-xs leading-relaxed', msg.role === 'user' ? 'bg-bg-tertiary text-text-primary rounded-tr-sm' : 'rounded-tl-sm')}
                style={msg.role === 'assistant' ? { background: 'rgba(249,115,22,0.08)', border: '1px solid rgba(249,115,22,0.15)', color: '#f9fafb' } : {}}
                dangerouslySetInnerHTML={{ __html: parseMarkdown(msg.content) }}
              />
              {msg.role === 'assistant' && msg.confidence && (
                <ConfidenceBadge confidence={msg.confidence} risk={msg.risk} />
              )}
            </div>
          </div>
        ))}

        {isTyping && (
          <div className="flex gap-2 max-w-[80%]">
            <div className="w-7 h-7 rounded-full bg-orange-500/20 flex items-center justify-center flex-shrink-0">
              <Bot className="w-3.5 h-3.5" style={{ color: '#f97316' }} />
            </div>
            <div className="p-2.5 rounded-2xl rounded-tl-sm flex items-center gap-1" style={{ background: 'rgba(249,115,22,0.08)', border: '1px solid rgba(249,115,22,0.15)' }}>
              {[0, 0.2, 0.4].map((delay, i) => (
                <span key={i} className="w-1.5 h-1.5 rounded-full" style={{ background: '#f97316', animation: `bounce 1s ${delay}s infinite`, display: 'inline-block' }} />
              ))}
            </div>
          </div>
        )}
        <div ref={endRef} />
      </div>

      {/* Input */}
      <form onSubmit={handleSubmit} className="p-3 border-t border-bg-tertiary flex gap-2">
        <input
          type="text"
          value={input}
          onChange={e => setInput(e.target.value)}
          placeholder="Ask about gates, wait times... (or use 🎤)"
          className="flex-1 bg-bg-tertiary border border-bg-tertiary rounded-xl px-3 py-2 text-xs outline-none focus:border-orange-500/50 transition-colors"
        />
        <button
          type="submit"
          disabled={!input.trim() || isTyping}
          className="px-3 rounded-xl transition-all disabled:opacity-40"
          style={{ background: '#f97316' }}
        >
          <Send className="w-4 h-4 text-white" />
        </button>
      </form>
    </div>
  );
}
