import { useState, useCallback } from 'react';

export function useIncidentLog() {
  const [logs, setLogs] = useState([]);

  const logIncident = useCallback((entry) => {
    setLogs(prev => {
      const newEntry = { id: Date.now() + Math.random(), timestamp: new Date(), ...entry };
      return [newEntry, ...prev].slice(0, 200);
    });
  }, []);

  return { logs, logIncident, setLogs };
}
