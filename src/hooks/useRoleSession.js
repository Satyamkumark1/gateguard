import { useState, useEffect } from 'react';

export function useRoleSession() {
  const [role, setRole] = useState(() => sessionStorage.getItem('gateguard_role') || null);
  const [fanTicket, setFanTicket] = useState(() => {
    try { return JSON.parse(sessionStorage.getItem('gateguard_ticket') || 'null'); }
    catch { return null; }
  });

  useEffect(() => {
    if (role) sessionStorage.setItem('gateguard_role', role);
    else sessionStorage.removeItem('gateguard_role');
  }, [role]);

  useEffect(() => {
    if (fanTicket) sessionStorage.setItem('gateguard_ticket', JSON.stringify(fanTicket));
    else sessionStorage.removeItem('gateguard_ticket');
  }, [fanTicket]);

  function login({ role: r, ticket, seatCode }) {
    setRole(r);
    if (ticket) setFanTicket({ ...ticket, seatCode });
    else setFanTicket(null);
  }

  function logout() {
    setRole(null);
    setFanTicket(null);
  }

  return { role, setRole, fanTicket, login, logout };
}
