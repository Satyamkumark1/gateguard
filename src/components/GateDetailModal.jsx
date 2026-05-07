import React from 'react';
import { X, TrendingUp, Clock, AlertTriangle } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';

export default function GateDetailModal({ gate, onClose }) {
  if (!gate) return null;

  const mockForecast = Array.from({ length: 12 }, (_, i) => {
    const time = new Date(Date.now() + i * 5 * 60000);
    return {
      time: time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      forecast: Math.min(100, Math.max(0, gate.crowd + (i * (gate.trend === 'up' ? 2 : gate.trend === 'down' ? -2 : 0)) + (Math.random() * 5 - 2.5)))
    };
  });

  return (
    <div className="fixed inset-0 z-[100] bg-bg-primary/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-bg-secondary border border-bg-tertiary rounded-2xl w-full max-w-2xl overflow-hidden shadow-2xl animate-slide-in-right">
        <div className="flex justify-between items-center p-6 border-b border-bg-tertiary">
          <div>
            <h2 className="text-2xl font-bold">Gate {gate.id} Analytics</h2>
            <p className="text-text-muted">{gate.label}</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-bg-tertiary rounded-full transition-colors">
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-bg-tertiary p-4 rounded-xl flex items-center gap-4">
            <div className="p-3 bg-bg-primary rounded-lg"><TrendingUp className="text-accent-blue" /></div>
            <div>
              <p className="text-sm text-text-muted">Current Load</p>
              <p className="text-xl font-bold">{Math.round(gate.crowd)}%</p>
            </div>
          </div>
          <div className="bg-bg-tertiary p-4 rounded-xl flex items-center gap-4">
            <div className="p-3 bg-bg-primary rounded-lg"><Clock className="text-accent-green" /></div>
            <div>
              <p className="text-sm text-text-muted">Est. Wait</p>
              <p className="text-xl font-bold">{gate.waitTime} mins</p>
            </div>
          </div>
          <div className="bg-bg-tertiary p-4 rounded-xl flex items-center gap-4">
            <div className="p-3 bg-bg-primary rounded-lg"><AlertTriangle className="text-accent-orange" /></div>
            <div>
              <p className="text-sm text-text-muted">Status</p>
              <p className="text-xl font-bold">{gate.status}</p>
            </div>
          </div>
        </div>

        <div className="p-6 pt-0">
          <h3 className="font-semibold mb-4">60-Minute Forecast</h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={mockForecast}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1a2332" />
                <XAxis dataKey="time" stroke="#4b5563" fontSize={12} tickMargin={10} />
                <YAxis stroke="#4b5563" fontSize={12} tickFormatter={(val) => `${val}%`} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0f1623', borderColor: '#1a2332', borderRadius: '8px' }}
                  itemStyle={{ color: '#3b82f6' }}
                />
                <Line type="monotone" dataKey="forecast" stroke="#3b82f6" strokeWidth={3} dot={{ fill: '#3b82f6', r: 4 }} activeDot={{ r: 6 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
