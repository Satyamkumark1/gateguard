import { useState, useEffect, useCallback } from 'react';

export function useEmergencyMode(emitSync) {
  const [isEmergency, setIsEmergency] = useState(false);
  const [emergencyStartTime, setEmergencyStartTime] = useState(null);

  const toggleEmergency = useCallback((state) => {
    const newState = state !== undefined ? state : !isEmergency;
    setIsEmergency(newState);
    
    if (newState) {
      setEmergencyStartTime(Date.now());
      if (window.speechSynthesis) {
        const msg = new SpeechSynthesisUtterance("Emergency mode activated. Please follow steward instructions.");
        window.speechSynthesis.speak(msg);
      }
    } else {
      setEmergencyStartTime(null);
    }
    
    emitSync({ type: 'EMERGENCY_TOGGLE', state: newState });
  }, [isEmergency, emitSync]);

  return { isEmergency, emergencyStartTime, toggleEmergency, setIsEmergency };
}
