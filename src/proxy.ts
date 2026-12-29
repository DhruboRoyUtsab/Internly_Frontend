import { NextResponse, type NextRequest } from 'next/server';
import {
  ACCESS_COOKIE,
  REFRESH_COOKIE,
  cookieOptions,
  isExpired,
  refreshTokens,
} from '@/lib/auth/tokens';

const PROTECTED = /^\/(student|recruiter|admin|account|internships\/[^/]+\/apply)(\/|$)/;

/**
 * Refreshes an expired access token before a page renders (Server Components cannot
 * set cookies) and sends guests to /login. Roles are checked by requireRole(), since
 * the token does not contain the role.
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
    response.cookies.set(ACCESS_COOKIE, result.accessToken, cookieOptions(result.accessToken));
    response.cookies.set(REFRESH_COOKIE, result.refreshToken, cookieOptions(result.refreshToken));
    return response;
  }

  const signedOut = result === 'rejected' || (!refresh && !request.cookies.has(ACCESS_COOKIE));
  let response = NextResponse.next();
  if (signedOut && PROTECTED.test(pathname)) {
    const login = new URL('/login', request.url);
    login.searchParams.set('next', pathname + search);
    response = NextResponse.redirect(login);
  }
  if (result === 'rejected') {
    response.cookies.delete(ACCESS_COOKIE);
    response.cookies.delete(REFRESH_COOKIE);
  }
  return response;
}

export const config = {
  // /api refreshes tokens itself, and the proxy would truncate large uploads.
  matcher: ['/((?!api/|_next/|.*\\.[a-z0-9]+$).*)'],
};
