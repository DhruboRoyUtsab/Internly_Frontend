import 'server-only';
import { cookies } from 'next/headers';
import { forbidden, redirect } from 'next/navigation';
import { cache } from 'react';
import { ApiError } from '@/lib/api/envelope';
import { publicApi, serverApi } from '@/lib/api/server';
import {
  ACCESS_COOKIE,
  REFRESH_COOKIE,
  isExpired,
  refreshTokens,
  sessionCookies,
  type Tokens,
} from './tokens';
import type { Role, User } from './types';

/** Stores the tokens after login. Server Actions and route handlers only. */
export async function setSession(tokens: Tokens) {
  const store = await cookies();
  for (const cookie of sessionCookies(tokens)) store.set(...cookie);
}

/** Forgets the tokens in this browser. Server Actions and route handlers only. */
export async function clearSession() {
  const store = await cookies();
  store.delete(ACCESS_COOKIE);
  store.delete(REFRESH_COOKIE);
}

/** Signs the user out: ends the session in the API, then forgets the tokens. */
export async function endSession() {
  const refreshToken = (await cookies()).get(REFRESH_COOKIE)?.value;
  if (refreshToken) {
    try {
      await publicApi('/auth/logout', {
        method: 'POST',
        body: { refreshToken },
        cache: 'no-store',
        signal: AbortSignal.timeout(5000),
      });
    } catch (error) {
      // The user must be able to sign out here even when the API is down.
      console.error('Could not end the session in the API', error);
    }
  }
  await clearSession();
}

/** Returns a usable access token, refreshing it first if needed. Route handlers only. */
export async function getFreshAccessToken(): Promise<string | undefined> {
  const store = await cookies();
  const access = store.get(ACCESS_COOKIE)?.value;
  if (!isExpired(access)) return access;

  const refresh = store.get(REFRESH_COOKIE)?.value;
  if (!refresh) return undefined;

  const result = await refreshTokens(refresh);
  if (result === 'rejected') await clearSession();
  if (typeof result === 'string') return undefined;

  await setSession(result);
  return result.accessToken;
}

/** The signed-in user, or null for guests. Runs once per request. */
export const getCurrentUser = cache(async (): Promise<User | null> => {
  if (!(await cookies()).has(ACCESS_COOKIE)) return null;
  try {
    return await serverApi<User>('/users/me');
  } catch (error) {
    // 401: token no longer valid. 403: account suspended.
    if (error instanceof ApiError && [401, 403].includes(error.status)) return null;
    throw error;
  }
});

export async function requireUser(): Promise<User> {
  const user = await getCurrentUser();
  if (user) return user;
  // A token the API refused before its time: the session was ended somewhere else.
  redirect((await cookies()).has(ACCESS_COOKIE) ? '/session-ended' : '/login');
}

/** Guards a page or layout. Guests go to /login; other roles see the 403 page. */
export async function requireRole(...roles: Role[]): Promise<User> {
  const user = await requireUser();
  if (!roles.includes(user.role)) forbidden();
  return user;
}
