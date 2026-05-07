import React from 'react';
import { Copy, CheckCircle, BarChart2 } from 'lucide-react';

export default function PostDemoReport({ stats, logs, onClose }) {
  const criticalLogs = logs.filter(l => l.severity === 'critical' || l.severity === 'emergency').length;

  const handleCopy = () => {
    const text = `GateGuard Demo Report
Total Emergencies: ${stats.emergenciesTriggered}
Critical Incidents: ${criticalLogs}
Peak Operations Maintained.`;
    navigator.clipboard.writeText(text);
  };

  return (
    <div className="fixed inset-0 z-[100] bg-bg-primary/90 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-bg-secondary border border-bg-tertiary rounded-2xl w-full max-w-lg p-8 animate-pulse-glow" style={{ animationIterationCount: 1 }}>
        <div className="flex flex-col items-center text-center mb-8">
          <div className="w-16 h-16 bg-accent-green/20 rounded-full flex items-center justify-center mb-4">
            <CheckCircle className="w-8 h-8 text-accent-green" />
          </div>
          <h2 className="text-3xl font-bold mb-2">Simulation Complete</h2>
          <p className="text-text-secondary">Summary of the 90-second scenario.</p>
        </div>

        <div className="space-y-4 mb-8">
          <div className="bg-bg-tertiary p-4 rounded-xl flex justify-between items-center">
            <span className="text-text-muted">Emergencies Triggered</span>
            <span className="font-bold text-xl">{stats.emergenciesTriggered}</span>
          </div>
          <div className="bg-bg-tertiary p-4 rounded-xl flex justify-between items-center">
            <span className="text-text-muted">Critical Logs</span>
            <span className="font-bold text-xl">{criticalLogs}</span>
          </div>
          <div className="bg-bg-tertiary p-4 rounded-xl flex justify-between items-center">
            <span className="text-text-muted">Total Events Logged</span>
            <span className="font-bold text-xl">{logs.length}</span>
          </div>
        </div>

        <div className="flex gap-4">
          <button onClick={handleCopy} className="flex-1 flex justify-center items-center gap-2 bg-bg-tertiary hover:bg-bg-tertiary/80 p-3 rounded-xl font-medium transition-colors">
            <Copy className="w-4 h-4" /> Copy Text
          </button>
          <button onClick={onClose} className="flex-1 bg-accent-blue hover:bg-accent-blue/90 text-white p-3 rounded-xl font-medium transition-colors">
            Return to Dashboard
          </button>
        </div>
      </div>
    </div>
  );
}
