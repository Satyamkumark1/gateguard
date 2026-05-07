import { useState, useEffect } from 'react';

export function useRoleSession() {
  const [role, setRole] = useState(() => {
    return sessionStorage.getItem('gateguard_role') || null;
  });

  useEffect(() => {
    if (role) {
      sessionStorage.setItem('gateguard_role', role);
    } else {
      sessionStorage.removeItem('gateguard_role');
    }
  }, [role]);

  function logout() {
    setRole(null);
  }

  return { role, setRole, logout };
}
