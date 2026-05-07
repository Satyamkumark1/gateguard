import { useState, useCallback } from 'react';

export function useSessionStats() {
  const [stats, setStats] = useState({
    peakCrowd: 0,
    statusChanges: 0,
    emergenciesTriggered: 0,
    totalEmergencyDuration: 0,
  });

  const updateStats = useCallback((updates) => {
    setStats(prev => ({ ...prev, ...updates }));
  }, []);

  return { stats, updateStats };
}
