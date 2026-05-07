import { useState, useCallback } from 'react';

export function useToasts() {
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback((toast) => {
    const id = Date.now() + Math.random().toString(36).substring(2);
    setToasts((current) => {
      const newToasts = [{ id, ...toast }, ...current].slice(0, 4);
      return newToasts;
    });

    setTimeout(() => {
      setToasts((current) => current.filter((t) => t.id !== id));
    }, toast.duration || 4000);
  }, []);

  const removeToast = useCallback((id) => {
    setToasts((current) => current.filter((t) => t.id !== id));
  }, []);

  return { toasts, addToast, removeToast };
}
