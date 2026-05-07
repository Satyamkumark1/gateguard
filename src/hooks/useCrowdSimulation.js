import { useState, useEffect, useRef, useCallback } from 'react';

export function getStatus(crowd) {
  if (crowd >= 90) return 'CRITICAL';
  if (crowd >= 75) return 'CROWDED';
  if (crowd >= 50) return 'BUSY';
  return 'OPEN';
}

export function getTrend(current, previous) {
  if (current > previous + 2) return 'up';
  if (current < previous - 2) return 'down';
  return 'stable';
}

const INITIAL_GATES = [
  { id: 'A', label: 'Gate A - North', crowd: 30, status: 'OPEN', waitTime: 2, trend: 'stable' },
  { id: 'B', label: 'Gate B - North East', crowd: 25, status: 'OPEN', waitTime: 1, trend: 'stable' },
  { id: 'C', label: 'Gate C - East', crowd: 40, status: 'OPEN', waitTime: 4, trend: 'up' },
  { id: 'D', label: 'Gate D - South', crowd: 20, status: 'OPEN', waitTime: 1, trend: 'down' },
  { id: 'E', label: 'Gate E - South West', crowd: 35, status: 'OPEN', waitTime: 3, trend: 'stable' },
  { id: 'F', label: 'Gate F - West', crowd: 45, status: 'OPEN', waitTime: 5, trend: 'stable' },
];

export function useCrowdSimulation({ isDemoMode, setIsDemoMode, isEmergency, toggleEmergency, logIncident, role }) {
  const [gates, setGates] = useState(INITIAL_GATES);
  const [demoElapsed, setDemoElapsed] = useState(0);
  const demoIntervalRef = useRef(null);
  const simIntervalRef = useRef(null);

  const updateGates = useCallback((updateFn) => {
    setGates(prevGates => {
      const newGates = prevGates.map(gate => {
        let newCrowd = updateFn(gate);
        if (isEmergency && (gate.id !== 'A' && gate.id !== 'D')) {
           newCrowd = Math.max(0, newCrowd - 5); // Empty out other gates in emergency
        }
        if (isEmergency && (gate.id === 'A' || gate.id === 'D')) {
           newCrowd = Math.min(100, newCrowd + 2); // Reroute to A and D
        }
        
        newCrowd = Math.max(0, Math.min(100, newCrowd));
        const newStatus = getStatus(newCrowd);
        const newTrend = getTrend(newCrowd, gate.crowd);
        const newWaitTime = Math.max(0, Math.floor(newCrowd / 8) + (newTrend === 'up' ? 2 : 0));

        if (newStatus !== gate.status && logIncident && role === 'Authority') {
          logIncident({
            type: 'status_change',
            message: `Gate ${gate.id}: ${gate.status} → ${newStatus}`,
            severity: newStatus === 'CRITICAL' ? 'critical' : newStatus === 'CROWDED' ? 'warning' : 'info',
            gate: gate.id
          });
        }

        return { ...gate, crowd: newCrowd, status: newStatus, trend: newTrend, waitTime: newWaitTime, lastUpdated: new Date() };
      });
      return newGates;
    });
  }, [isEmergency, logIncident, role]);

  useEffect(() => {
    if (isDemoMode) {
      if (simIntervalRef.current) clearInterval(simIntervalRef.current);
      setDemoElapsed(0);
      setGates(INITIAL_GATES);

      demoIntervalRef.current = setInterval(() => {
        setDemoElapsed(prev => {
          const next = prev + 1;
          if (next >= 90) {
            setIsDemoMode(false);
            if (toggleEmergency && isEmergency) toggleEmergency(false);
            return 90;
          }
          
          if (next === 30 && logIncident && role === 'Authority') {
            logIncident({ type: 'demo_event', message: 'Demo Phase: Crowd surge at Gate C', severity: 'warning' });
          }
          if (next === 45) {
            if (toggleEmergency && !isEmergency) toggleEmergency(true);
            if (logIncident && role === 'Authority') logIncident({ type: 'demo_event', message: 'Demo Phase: Emergency triggered', severity: 'emergency' });
          }
          if (next === 75) {
            if (toggleEmergency && isEmergency) toggleEmergency(false);
            if (logIncident && role === 'Authority') logIncident({ type: 'demo_event', message: 'Demo Phase: Emergency resolved', severity: 'success' });
          }

          updateGates(gate => {
            if (next > 30 && next <= 45 && gate.id === 'C') {
              return gate.crowd + 5;
            }
            if (next > 75) {
              return gate.crowd - 2;
            }
            return gate.crowd + (Math.random() * 4 - 2);
          });
          
          return next;
        });
      }, 1000);
    } else {
      if (demoIntervalRef.current) clearInterval(demoIntervalRef.current);
      simIntervalRef.current = setInterval(() => {
        updateGates(gate => gate.crowd + (Math.random() * 6 - 3));
      }, 3000);
    }

    return () => {
      if (demoIntervalRef.current) clearInterval(demoIntervalRef.current);
      if (simIntervalRef.current) clearInterval(simIntervalRef.current);
    };
  }, [isDemoMode, setIsDemoMode, updateGates, isEmergency, toggleEmergency, logIncident, role]);

  return { gates, setGates, demoElapsed };
}
