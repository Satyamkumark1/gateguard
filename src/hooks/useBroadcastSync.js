import { useRef, useEffect, useCallback } from 'react';

export function useBroadcastSync({ role, onReceive }) {
  const channel = useRef(null);

  useEffect(() => {
    channel.current = new BroadcastChannel('gateguard_sync');
    channel.current.onmessage = (event) => {
      if (onReceive) {
        onReceive(event.data);
      }
    };

    return () => {
      channel.current.close();
    };
  }, [onReceive]);

  const emit = useCallback((data) => {
    if (channel.current) {
      channel.current.postMessage({ ...data, senderRole: role, timestamp: Date.now() });
    }
  }, [role]);

  return { emit };
}
