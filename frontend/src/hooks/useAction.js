import { useRef, useState } from 'react';

export function useAction() {
  const inFlight = useRef(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState(null);

  async function run(operation, onSuccess) {
    if (inFlight.current) return;
    inFlight.current = true;
    setPending(true);
    setError(null);
    try {
      const result = await operation();
      onSuccess?.(result);
    } catch (failure) {
      setError(failure);
    } finally {
      inFlight.current = false;
      setPending(false);
    }
  }
  return { run, pending, error, clear: () => setError(null) };
}
