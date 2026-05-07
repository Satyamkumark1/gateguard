import { useState, useCallback } from 'react';

export function useAIAnalysis() {
  const [messages, setMessages] = useState([
    { role: 'assistant', content: 'Hello! I am your GateGuard AI. Ask me about gate status, routing, or emergency procedures.', timestamp: Date.now() }
  ]);
  const [isTyping, setIsTyping] = useState(false);

  const sendMessage = useCallback((text, gates) => {
    const userMsg = { role: 'user', content: text, timestamp: Date.now() };
    setMessages(prev => [...prev, userMsg]);
    setIsTyping(true);

    setTimeout(() => {
      let response = "I'm monitoring the situation.";
      const lowerText = text.toLowerCase();

      if (lowerText.includes('best') || lowerText.includes('recommend')) {
        const bestGate = [...gates].sort((a,b) => a.crowd - b.crowd)[0];
        response = `Based on current real-time data, Gate ${bestGate.id} is your best option with only ${bestGate.crowd}% capacity and ${bestGate.waitTime} min wait time.`;
      } else if (lowerText.includes('worst') || lowerText.includes('crowded')) {
        const worstGate = [...gates].sort((a,b) => b.crowd - a.crowd)[0];
        response = `Gate ${worstGate.id} is currently experiencing the highest traffic at ${worstGate.crowd}% capacity. I recommend avoiding it.`;
      } else if (lowerText.includes('emergency')) {
        response = `In case of emergency, immediately proceed to Gates A or D. Follow steward instructions.`;
      } else {
        response = `I understand you're asking about "${text}". Gate conditions are changing dynamically. Keep an eye on the dashboard for real-time updates.`;
      }

      setMessages(prev => [...prev, { role: 'assistant', content: response, timestamp: Date.now() }]);
      setIsTyping(false);
    }, 1500 + Math.random() * 1000);
  }, []);

  return { messages, isTyping, sendMessage };
}
