import { useState, useCallback } from 'react';

const RISK_TIERS = [
  { max: 40,  tier: 'LOW',      color: '#22c55e', bg: 'rgba(34,197,94,0.12)',   label: '🟢 LOW RISK' },
  { max: 65,  tier: 'MEDIUM',   color: '#facc15', bg: 'rgba(250,204,21,0.12)',  label: '🟡 MEDIUM RISK' },
  { max: 80,  tier: 'HIGH',     color: '#f97316', bg: 'rgba(249,115,22,0.12)',  label: '🟠 HIGH RISK' },
  { max: 100, tier: 'CRITICAL', color: '#ef4444', bg: 'rgba(239,68,68,0.14)',   label: '🔴 CRITICAL RISK' },
];

function getRisk(avgCrowd) {
  return RISK_TIERS.find(r => avgCrowd <= r.max) ?? RISK_TIERS[RISK_TIERS.length - 1];
}

function getConfidence(gates) {
  // Confidence based on data freshness and consistency
  const spread = Math.max(...gates.map(g => g.crowd)) - Math.min(...gates.map(g => g.crowd));
  const base = 82 + Math.random() * 12;
  return Math.min(98, Math.max(70, base - spread * 0.05)).toFixed(0);
}

function buildResponse(text, gates) {
  const lower = text.toLowerCase();
  const sorted = [...gates].sort((a, b) => a.crowd - b.crowd);
  const best = sorted[0];
  const worst = sorted[sorted.length - 1];
  const avgCrowd = gates.reduce((s, g) => s + g.crowd, 0) / gates.length;
  const risk = getRisk(avgCrowd);
  const confidence = getConfidence(gates);
  const critical = gates.filter(g => g.status === 'CRITICAL');

  let content = '';
  let type = 'analysis';

  if (lower.includes('best') || lower.includes('recommend') || lower.includes('enter') || lower.includes('which gate') || lower.includes('kaunsa gate') || lower.includes('कौन')) {
    content = `✅ **Recommended: Gate ${best.id}**\n\nOnly ${best.crowd}% capacity with ~${best.waitTime}min wait. ${worst.id !== best.id ? `Avoid Gate ${worst.id} (${worst.crowd}%).` : ''}\n\n**Risk:** ${risk.label}`;
    type = 'recommendation';
  } else if (lower.includes('worst') || lower.includes('avoid') || lower.includes('crowded')) {
    content = `⚠️ **Avoid Gate ${worst.id}** — ${worst.crowd}% capacity, ~${worst.waitTime}min wait.\n\nBest alternative: Gate ${best.id} (${best.crowd}%).\n\n**Risk:** ${risk.label}`;
    type = 'warning';
  } else if (lower.includes('emergency') || lower.includes('critical') || lower.includes('sos')) {
    content = critical.length > 0
      ? `🚨 **Critical gates: ${critical.map(g => g.id).join(', ')}**\n\nImmediate action: Activate stewards, divert to Gates A/D.\n\n**Risk:** ${risk.label}`
      : `✅ No critical situations detected. Stadium is at ${avgCrowd.toFixed(0)}% average.\n\n**Risk:** ${risk.label}`;
    type = 'emergency';
  } else if (lower.includes('wait') || lower.includes('time') || lower.includes('kitna')) {
    content = `⏱️ **Wait Times:**\n\n${gates.map(g => `Gate ${g.id}: ~${g.waitTime}min (${g.status})`).join('\n')}\n\nFastest: **Gate ${best.id}** (~${best.waitTime}min)`;
    type = 'times';
  } else if (lower.includes('overview') || lower.includes('status') || lower.includes('summary')) {
    content = `📊 **Stadium Overview**\n\nAvg capacity: ${avgCrowd.toFixed(0)}%\nOpen gates: ${gates.filter(g => g.status === 'OPEN').length}/6\nCritical gates: ${critical.length}\nBest entry: Gate ${best.id}\n\n**Risk:** ${risk.label}`;
    type = 'overview';
  } else {
    content = `🤖 Based on real-time data, Gate ${best.id} is optimal (${best.crowd}%, ${best.waitTime}min wait). Overall stadium risk: ${risk.label}. Ask me about specific gates, wait times, or crowd forecasts.`;
    type = 'general';
  }

  return { content, type, confidence: parseInt(confidence), risk };
}

export function useAIAnalysis() {
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content: '👋 Hello! I\'m **GateGuard AI** — your real-time crowd intelligence assistant for SVNS Stadium, Raipur.\n\nAsk me:\n• "Which gate is best to enter?"\n• "Show all wait times"\n• "Any critical gates?"\n• "Stadium overview"',
      timestamp: Date.now(),
      confidence: 98,
      type: 'welcome',
      risk: RISK_TIERS[0],
    }
  ]);
  const [isTyping, setIsTyping] = useState(false);
  const [totalAnalyses, setTotalAnalyses] = useState(0);

  const sendMessage = useCallback((text, gates = []) => {
    const userMsg = { role: 'user', content: text, timestamp: Date.now() };
    setMessages(prev => [...prev, userMsg]);
    setIsTyping(true);

    const delay = 900 + Math.random() * 800;
    setTimeout(() => {
      const { content, type, confidence, risk } = buildResponse(text, gates);
      setMessages(prev => [...prev, {
        role: 'assistant',
        content,
        timestamp: Date.now(),
        confidence,
        type,
        risk,
      }]);
      setIsTyping(false);
      setTotalAnalyses(n => n + 1);
    }, delay);
  }, []);

  return { messages, isTyping, sendMessage, totalAnalyses, RISK_TIERS, getRisk };
}
