import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Mic, MicOff, X } from 'lucide-react';
import { useVoiceCommands } from '../hooks/useVoiceCommands';

export default function VoiceMicButton({ onCommand, disabled }) {
  const [showTranscript, setShowTranscript] = useState(false);
  const [displayText, setDisplayText] = useState('');

  const handleTranscript = useCallback((text) => {
    setDisplayText(text);
    setShowTranscript(true);
    onCommand && onCommand(text);
    setTimeout(() => setShowTranscript(false), 3000);
  }, [onCommand]);

  const { isListening, transcript, startListening, stopListening, isSupported } = useVoiceCommands({
    onTranscript: handleTranscript,
    isEnabled: !disabled,
  });

  useEffect(() => {
    if (transcript) setDisplayText(transcript);
  }, [transcript]);

  if (!isSupported) return null;

  return (
    <div className="relative">
      {/* Transcript popup */}
      {showTranscript && displayText && (
        <div
          className="absolute bottom-14 right-0 w-56 p-2.5 rounded-xl text-xs font-medium shadow-xl"
          style={{
            background: 'rgba(15,22,35,0.97)',
            border: '1px solid rgba(59,130,246,0.4)',
            color: '#94a3b8',
            backdropFilter: 'blur(12px)',
            animation: 'fade-in 0.2s ease',
          }}
        >
          <div className="flex items-center gap-1.5 mb-1">
            <div className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-pulse" />
            <span style={{ color: '#3b82f6', fontWeight: 700, fontSize: 9 }}>RECOGNIZED</span>
          </div>
          "{displayText}"
        </div>
      )}

      {/* Mic button */}
      <button
        onClick={isListening ? stopListening : startListening}
        className="relative w-10 h-10 rounded-xl flex items-center justify-center transition-all"
        style={{
          background: isListening ? 'rgba(59,130,246,0.2)' : 'rgba(255,255,255,0.06)',
          border: `1.5px solid ${isListening ? 'rgba(59,130,246,0.6)' : 'rgba(255,255,255,0.08)'}`,
          boxShadow: isListening ? '0 0 20px rgba(59,130,246,0.4)' : 'none',
        }}
        title={isListening ? 'Stop listening' : 'Voice command (say: "which gate is best?")'}
      >
        {/* Pulse rings when listening */}
        {isListening && (
          <>
            <div className="absolute inset-0 rounded-xl border-2 border-blue-400 opacity-40" style={{ animation: 'ping 1s ease-in-out infinite' }} />
            <div className="absolute inset-0 rounded-xl border border-blue-400 opacity-20" style={{ animation: 'ping 1s ease-in-out 0.3s infinite' }} />
          </>
        )}
        {isListening
          ? <Mic className="w-4 h-4 text-blue-400" style={{ animation: 'pulse-glow 0.8s ease-in-out infinite' }} />
          : <MicOff className="w-4 h-4" style={{ color: 'rgba(255,255,255,0.4)' }} />
        }
      </button>
    </div>
  );
}
