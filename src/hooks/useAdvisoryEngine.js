import { useState, useEffect } from 'react';

export function useAdvisoryEngine(gates, isEmergency) {
  const [advisories, setAdvisories] = useState([]);

  useEffect(() => {
    if (isEmergency) {
      setAdvisories([
        "EMERGENCY MODE ACTIVATED. PLEASE PROCEED CALMLY TO GATES A OR D.",
        "ALL OTHER GATES ARE CURRENTLY CLOSED FOR ENTRY.",
        "FOLLOW STEWARD INSTRUCTIONS AND AVOID RUNNING."
      ]);
      return;
    }

    const newAdvisories = ["Welcome to SVNS Stadium Raipur. Have a great match!"];
    
    const criticalGates = gates.filter(g => g.status === 'CRITICAL');
    if (criticalGates.length > 0) {
      newAdvisories.push(`AVOID GATE ${criticalGates.map(g=>g.id).join(', ')} - High crowd density.`);
    }

    const openGates = gates.filter(g => g.status === 'OPEN').sort((a,b) => a.crowd - b.crowd);
    if (openGates.length > 0) {
      newAdvisories.push(`Gate ${openGates[0].id} is currently experiencing the lowest wait times.`);
    }

    setAdvisories(newAdvisories);
  }, [gates, isEmergency]);

  return { advisories };
}
