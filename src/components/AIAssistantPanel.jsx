import React, { useState, useRef, useEffect } from 'react';
import { Send, Bot, User } from 'lucide-react';
import { cn } from '../lib/utils';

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

  return (
    <div className="bg-bg-secondary border border-bg-tertiary rounded-xl flex flex-col h-[500px]">
      <div className="p-4 border-b border-bg-tertiary flex items-center gap-3">
        <div className="p-2 bg-accent-blue/10 rounded-lg"><Bot className="w-5 h-5 text-accent-blue" /></div>
        <h3 className="font-bold">GateGuard AI</h3>
      </div>
      
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((msg, i) => (
          <div key={i} className={cn("flex gap-3 max-w-[85%]", msg.role === 'user' ? "ml-auto flex-row-reverse" : "")}>
            <div className={cn("w-8 h-8 rounded-full flex items-center justify-center shrink-0", msg.role === 'user' ? "bg-bg-tertiary" : "bg-accent-blue/20")}>
              {msg.role === 'user' ? <User className="w-4 h-4 text-text-secondary" /> : <Bot className="w-4 h-4 text-accent-blue" />}
            </div>
            <div className={cn("p-3 rounded-2xl text-sm", msg.role === 'user' ? "bg-bg-tertiary text-text-primary rounded-tr-sm" : "bg-accent-blue/10 text-text-primary rounded-tl-sm")}>
              {msg.content}
            </div>
          </div>
        ))}
        {isTyping && (
          <div className="flex gap-3 max-w-[85%]">
            <div className="w-8 h-8 rounded-full bg-accent-blue/20 flex items-center justify-center shrink-0">
              <Bot className="w-4 h-4 text-accent-blue" />
            </div>
            <div className="p-3 rounded-2xl bg-accent-blue/10 rounded-tl-sm flex items-center gap-1">
              <span className="w-2 h-2 bg-accent-blue rounded-full animate-bounce"></span>
              <span className="w-2 h-2 bg-accent-blue rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></span>
              <span className="w-2 h-2 bg-accent-blue rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></span>
            </div>
          </div>
        )}
        <div ref={endRef} />
      </div>

      <form onSubmit={handleSubmit} className="p-3 border-t border-bg-tertiary flex gap-2">
        <input 
          type="text" 
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask about gates, wait times..."
          className="flex-1 bg-bg-tertiary border border-bg-tertiary rounded-lg px-4 py-2 text-sm outline-none focus:border-accent-blue transition-colors"
        />
        <button 
          type="submit"
          disabled={!input.trim() || isTyping}
          className="bg-accent-blue hover:bg-accent-blue/90 text-white p-2 rounded-lg transition-colors disabled:opacity-50"
        >
          <Send className="w-5 h-5" />
        </button>
      </form>
    </div>
  );
}
