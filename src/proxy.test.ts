import { NextRequest } from 'next/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ACCESS_COOKIE, REFRESH_COOKIE } from '@/lib/auth/tokens';
import { proxy } from './proxy';

const DAY = 24 * 60 * 60;
const now = () => Math.floor(Date.now() / 1000);
const token = (exp: number) => `x.${btoa(JSON.stringify({ exp }))}.x`;

const visit = (path: string, cookies: Record<string, string> = {}) =>
  proxy(
    new NextRequest(`http://localhost:3001${path}`, {
      headers: {
        cookie: Object.entries(cookies)
          .map((pair) => pair.join('='))
          .join('; '),
      },
    }),
  );

const refreshAnswers = (status: number, data?: unknown) =>
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(Response.json({ data }, { status })));

const goesTo = (response: Response) => {
  const location = response.headers.get('location');
  return location && location.replace('http://localhost:3001', '');
};

describe('proxy', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('sends guests to sign in, and back to their page afterwards', async () => {
    expect(goesTo(await visit('/admin/users?page=2'))).toBe(
      '/login?next=%2Fadmin%2Fusers%3Fpage%3D2',
    );
    expect(goesTo(await visit('/internships'))).toBeNull();
  });

  it('tells people with an old session that it has ended', async () => {
    refreshAnswers(401);
    const response = await visit('/student/profile', { [REFRESH_COOKIE]: token(now() - DAY) });
    expect(goesTo(response)).toBe('/session-ended?next=%2Fstudent%2Fprofile');
    // Forgotten, so the next visit is an ordinary guest visit.
    expect(response.cookies.get(REFRESH_COOKIE)?.value).toBe('');
  });

  it('leaves public pages alone when the session has ended', async () => {
    refreshAnswers(401);
    expect(goesTo(await visit('/', { [REFRESH_COOKIE]: token(now() - DAY) }))).toBeNull();
  });

  it('does not sign anyone out while the API is down', async () => {
    refreshAnswers(503);
    const response = await visit('/account', { [REFRESH_COOKIE]: token(now() + DAY) });
    expect(goesTo(response)).toBeNull();
    expect(response.cookies.getAll()).toEqual([]);
  });

  it('renews the session, and keeps the refresh cookie longer than its token', async () => {
    const refreshToken = token(now() + 7 * DAY);
    refreshAnswers(201, { accessToken: token(now() + 900), refreshToken });
    const response = await visit('/account', { [REFRESH_COOKIE]: token(now() + DAY) });

    expect(goesTo(response)).toBeNull();
    const refresh = response.cookies.get(REFRESH_COOKIE);
    expect(refresh?.value).toBe(refreshToken);
    const days = (Number(refresh?.expires) / 1000 - now()) / DAY;
    expect(days).toBeCloseTo(37, 1);
    expect(response.cookies.get(ACCESS_COOKIE)?.httpOnly).toBe(true);
  });
});
