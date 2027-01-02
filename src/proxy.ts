import { NextResponse, type NextRequest } from 'next/server';
import {
  ACCESS_COOKIE,
  REFRESH_COOKIE,
  isExpired,
  refreshTokens,
  sessionCookies,
} from '@/lib/auth/tokens';

const PROTECTED = /^\/(student|recruiter|admin|account|internships\/[^/]+\/apply)(\/|$)/;

/**
 * Refreshes an expired access token before a page renders (Server Components cannot
 * set cookies). Sends guests to /login, and people whose session ran out to
 * /session-ended. Roles are checked by requireRole(), since the token does not contain
 * the role.
 */
export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const refresh = request.cookies.get(REFRESH_COOKIE)?.value;
  const result =
    refresh && isExpired(request.cookies.get(ACCESS_COOKIE)?.value)
      ? await refreshTokens(refresh)
      : null;

  if (result && typeof result === 'object') {
    // On the request for this render, and on the response for the browser.
    request.cookies.set(ACCESS_COOKIE, result.accessToken);
    request.cookies.set(REFRESH_COOKIE, result.refreshToken);
    const response = NextResponse.next({ request });
    for (const cookie of sessionCookies(result)) response.cookies.set(...cookie);
    return response;
  }

  const ended = result === 'rejected';
  const guest = !refresh && !request.cookies.has(ACCESS_COOKIE);
  let response = NextResponse.next();
  if ((ended || guest) && PROTECTED.test(pathname)) {
    const target = new URL(ended ? '/session-ended' : '/login', request.url);
    target.searchParams.set('next', pathname + search);
    response = NextResponse.redirect(target);
  }
  if (ended) {
    response.cookies.delete(ACCESS_COOKIE);
    response.cookies.delete(REFRESH_COOKIE);
  }
  return response;
}

export const config = {
  // /api refreshes tokens itself, and the proxy would truncate large uploads.
  matcher: ['/((?!api/|_next/|.*\\.[a-z0-9]+$).*)'],
};
