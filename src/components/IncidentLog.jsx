import React, { useState } from 'react';
import { Filter, AlertCircle, Info, CheckCircle, AlertOctagon } from 'lucide-react';
import { cn } from '../lib/utils';

export default function IncidentLog({ logs }) {
  const [filter, setFilter] = useState('all');

  const filteredLogs = logs.filter(log => filter === 'all' || log.severity === filter);

  const getIcon = (severity) => {
    switch(severity) {
      case 'emergency':
      case 'critical': return <AlertOctagon className="w-4 h-4 text-accent-red" />;
      case 'warning': return <AlertCircle className="w-4 h-4 text-accent-yellow" />;
      case 'success': return <CheckCircle className="w-4 h-4 text-accent-green" />;
      default: return <Info className="w-4 h-4 text-accent-blue" />;
    }
  };

  return (
    <div className="bg-bg-secondary border border-bg-tertiary rounded-xl flex flex-col h-full max-h-[600px]">
      <div className="p-4 border-b border-bg-tertiary flex justify-between items-center">
        <h3 className="font-bold flex items-center gap-2"><Filter className="w-4 h-4"/> Incident Log</h3>
        <select 
          className="bg-bg-tertiary border border-bg-tertiary rounded-lg px-2 py-1 text-sm outline-none"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        >
          <option value="all">All Events</option>
          <option value="critical">Critical</option>
          <option value="warning">Warnings</option>
          <option value="info">Info</option>
        </select>
      </div>
      <div className="p-4 overflow-y-auto flex-1 space-y-3">
        {filteredLogs.length === 0 ? (
          <p className="text-text-muted text-center py-8">No incidents recorded.</p>
        ) : (
          filteredLogs.map(log => (
            <div key={log.id} className="flex gap-3 text-sm p-2 rounded-lg hover:bg-bg-tertiary transition-colors">
              <div className="mt-0.5 shrink-0">{getIcon(log.severity)}</div>
              <div className="flex-1">
                <div className="flex justify-between">
                  <span className="font-semibold text-text-primary">{log.type.replace('_', ' ').toUpperCase()}</span>
                  <span className="text-text-muted text-xs">{new Date(log.timestamp).toLocaleTimeString()}</span>
                </div>
                <p className="text-text-secondary mt-1">{log.message}</p>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
