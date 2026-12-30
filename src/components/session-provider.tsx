'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { User } from '@/lib/auth/types';

interface Session {
  user: User | null;
  /** True until the first check finishes. */
  loading: boolean;
  /** Call after login or after changing the user's own details. */
  refresh: () => Promise<void>;
  /** Signs out, then loads `path`: the home page unless given. */
  signOut: (path?: string) => Promise<void>;
}

const SessionContext = createContext<Session | null>(null);

async function fetchUser(signal?: AbortSignal): Promise<User | null> {
  const response = await fetch('/api/session', { signal });
  return response.ok ? (await response.json()).user : null;
}

/**
 * Loads the user in the browser rather than in the root layout. Reading cookies there
 * would make every page dynamic, and public pages must stay static.
 */
export function SessionProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();
    fetchUser(controller.signal)
      .catch(() => null)
      .then((current) => {
        if (controller.signal.aborted) return;
        setUser(current);
        setLoading(false);
      });
    return () => controller.abort();
  }, []);

  const refresh = useCallback(async () => setUser(await fetchUser()), []);

  const signOut = useCallback(async (path = '/') => {
    const response = await fetch('/api/session', { method: 'DELETE' });
    if (!response.ok) throw new Error('Could not sign out. Please try again.');
    // A full load, so no cached page of this user stays in memory.
    window.location.assign(path);
  }, []);

  const value = useMemo(
    () => ({ user, loading, refresh, signOut }),
    [user, loading, refresh, signOut],
  );
  return <SessionContext value={value}>{children}</SessionContext>;
}

export function useSession(): Session {
  const session = useContext(SessionContext);
  if (!session) throw new Error('useSession must be used inside <SessionProvider>');
  return session;
}
