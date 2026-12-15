import { useEffect, useState } from 'react';
import { messageOf } from '../api/todos';

export function useRequest<T>(load: (signal: AbortSignal) => Promise<T>) {
  const [snapshot, setSnapshot] = useState<{ source: typeof load; data: T }>();
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    async function run() {
      setLoading(true);
      setError('');
      try {
        const result = await load(signal);
        if (!signal.aborted) setSnapshot({ source: load, data: result });
      } catch (err: unknown) {
        if (!signal.aborted) setError(messageOf(err));
      } finally {
        if (!signal.aborted) setLoading(false);
      }
    }
    void run();
    return () => controller.abort();
  }, [load, attempt]);

  const data = snapshot?.source === load ? snapshot.data : undefined;
  return {
    data,
    error,
    loading: loading || (!error && data === undefined),
    retry: () => setAttempt((n) => n + 1),
  };
}
