/**
 * Petit hook de chargement de données : expose data / loading / error / refetch.
 * Utilisé avec <AsyncBoundary> pour homogénéiser les états (FE-004/704).
 */
import { useCallback, useEffect, useRef, useState } from 'react';

export function useAsync<T>(fn: () => Promise<T>, deps: unknown[] = []) {
  const [data, setData] = useState<T | undefined>(undefined);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<unknown>(undefined);
  const mounted = useRef(true);

  const run = useCallback(async () => {
    setLoading(true);
    setError(undefined);
    try {
      const r = await fn();
      if (mounted.current) setData(r);
    } catch (e) {
      if (mounted.current) setError(e);
    } finally {
      if (mounted.current) setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  useEffect(() => {
    mounted.current = true;
    run();
    return () => {
      mounted.current = false;
    };
  }, [run]);

  return { data, loading, error, refetch: run, setData };
}
