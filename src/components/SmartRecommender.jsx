import React, { useState } from 'react';
import { Compass, CheckCircle2, Navigation } from 'lucide-react';

export default function SmartRecommender({ gates, isEmergency }) {
  const [seat, setSeat] = useState('');
  const [recommendation, setRecommendation] = useState(null);

  const handleRecommend = (e) => {
    e.preventDefault();
    if (!seat) return;

    if (isEmergency) {
      setRecommendation({ gate: 'A', reason: 'Emergency protocol active. Nearest safe exit.' });
      return;
    }

    // Dummy logic for recommendation based on seat prefix (N, S, E, W) and gate crowds
    const prefix = seat.charAt(0).toUpperCase();
    let bestGates = [...gates].filter(g => g.status !== 'CRITICAL' && g.status !== 'CROWDED');
    if (bestGates.length === 0) bestGates = [...gates];

    bestGates.sort((a,b) => a.crowd - b.crowd);
    
    // In a real app we'd map seat sections to gates, but for demo we just pick the least crowded one
    setRecommendation({
      gate: bestGates[0].id,
      reason: `Wait time is only ${bestGates[0].waitTime} mins. Best route to Section ${prefix}.`
    });
  };

  return (
    <div className="bg-bg-secondary border border-bg-tertiary rounded-xl p-4 flex flex-col h-full">
      <h3 className="font-bold flex items-center gap-2 mb-4"><Compass className="w-4 h-4" /> Smart Recommender</h3>
      
      <form onSubmit={handleRecommend} className="flex gap-2 mb-4">
        <input 
          type="text" 
          placeholder="Enter Seat (e.g. N23)" 
          value={seat}
          onChange={(e) => setSeat(e.target.value)}
          className="flex-1 bg-bg-tertiary border border-bg-tertiary rounded-lg px-3 py-2 outline-none focus:border-accent-blue transition-colors text-sm uppercase"
        />
        <button type="submit" className="bg-bg-tertiary hover:bg-bg-tertiary/80 text-text-primary px-4 rounded-lg text-sm font-medium transition-colors">
          Find
        </button>
      </form>

      {recommendation ? (
        <div className="flex-1 flex flex-col items-center justify-center text-center p-4 bg-accent-green/10 border border-accent-green/20 rounded-xl animate-slide-in-right">
          <div className="w-12 h-12 bg-accent-green/20 rounded-full flex items-center justify-center mb-3">
            <CheckCircle2 className="w-6 h-6 text-accent-green" />
          </div>
          <h4 className="text-2xl font-bold text-accent-green mb-1">Gate {recommendation.gate}</h4>
          <p className="text-sm text-text-secondary">{recommendation.reason}</p>
          <button className="mt-4 flex items-center gap-2 text-xs font-bold text-accent-green hover:underline">
            <Navigation className="w-3 h-3" /> Get Directions
          </button>
        </div>
      ) : (
        <div className="flex-1 flex flex-col items-center justify-center text-center p-4 text-text-muted">
          <Navigation className="w-8 h-8 mb-2 opacity-50" />
          <p className="text-sm">Enter your seat number for a personalized gate recommendation.</p>
        </div>
      )}
    </div>
  );
}
