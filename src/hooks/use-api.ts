'use client';

import { useEffect, useState } from 'react';
import { api } from '@/lib/api/client';

/**
 * Loads data in the browser, for things opened on demand such as a drawer. Pages load
 * their data on the server instead. Answers that arrive after `path` changed are dropped.
 */
export function useApi<T>(path: `/${string}`) {
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<{ key: string; data?: T; error?: unknown }>();
  const key = `${path}#${attempt}`;

  useEffect(() => {
    const controller = new AbortController();
    api<T>(path, { signal: controller.signal })
      .then(
        (data) => ({ key, data }),
        (error: unknown) => ({ key, error }),
      )
      .then((next) => {
        if (!controller.signal.aborted) setResult(next);
      });
    return () => controller.abort();
  }, [path, key]);

  const current = result?.key === key ? result : undefined;
  return {
    data: current?.data,
    error: current?.error,
    loading: !current,
    retry: () => setAttempt((count) => count + 1),
  };
}
