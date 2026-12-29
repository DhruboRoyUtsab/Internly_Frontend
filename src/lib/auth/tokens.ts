/** Token helpers shared by proxy.ts, route handlers and server code. */

export const API_URL = process.env.API_URL ?? 'http://localhost:3000/api/v1';

export const ACCESS_COOKIE = 'internly_access';
export const REFRESH_COOKIE = 'internly_refresh';

export interface Tokens {
  accessToken: string;
  refreshToken: string;
}

/** Reads `exp` (seconds) without verifying the signature. The API verifies it. */
export function tokenExpiry(token: string): number | null {
  try {
    const payload = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    const { exp } = JSON.parse(atob(payload));
    return typeof exp === 'number' ? exp : null;
  } catch {
    return null;
  }
}

/** True when the token is missing, unreadable or about to expire. */
export function isExpired(token: string | undefined, now = Date.now()): boolean {
  const exp = token ? tokenExpiry(token) : null;
  return exp === null || exp * 1000 - now < 30_000;
}

const DAY = 24 * 60 * 60 * 1000;

function cookieOptions(token: string, keepFor = 0) {
  const exp = tokenExpiry(token);
  return {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    ...(exp !== null && { expires: new Date(exp * 1000 + keepFor) }),
  } as const;
}

/**
 * Both cookies, as arguments for `cookies.set()`. The refresh cookie outlives its token
 * by 30 days: the API refuses the old token, which tells a returning user apart from a
 * guest, so they see that their session has ended.
 */
export function sessionCookies({ accessToken, refreshToken }: Tokens) {
  return [
    [ACCESS_COOKIE, accessToken, cookieOptions(accessToken)],
    [REFRESH_COOKIE, refreshToken, cookieOptions(refreshToken, 30 * DAY)],
  ] as const;
}

/**
 * Exchanges the refresh token for new tokens.
 * Returns 'rejected' when the API refuses it (expired, deleted or suspended user)
 * and 'unavailable' when the API cannot answer, so an outage does not sign people out.
 */
export async function refreshTokens(
  refreshToken: string,
): Promise<Tokens | 'rejected' | 'unavailable'> {
  try {
    const response = await fetch(`${API_URL}/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken }),
      cache: 'no-store',
    });
    if (response.ok) return (await response.json()).data as Tokens;
    return response.status >= 500 || response.status === 429 ? 'unavailable' : 'rejected';
  } catch {
    return 'unavailable';
  }
}
