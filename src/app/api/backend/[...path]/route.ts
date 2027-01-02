import type { NextRequest } from 'next/server';
import { forwardedFor } from '@/lib/api/forwarded';
import { getFreshAccessToken } from '@/lib/auth/session';
import { API_URL } from '@/lib/auth/tokens';
import { downloadPolicy } from '@/lib/security/headers';
import { isTrustedRequest } from '@/lib/security/same-origin';

// These return tokens, which must stay out of browser JavaScript.
// Log in through a Server Action that calls setSession() instead.
const SERVER_ONLY = new Set(['auth/login', 'auth/refresh']);

function failure(status: number, message: string) {
  return Response.json({ success: false, statusCode: status, message }, { status });
}

/** Forwards browser requests to the NestJS API with the user's token attached. */
async function forward(request: NextRequest, { params }: RouteContext<'/api/backend/[...path]'>) {
  if (!isTrustedRequest(request)) return failure(403, 'This request came from another website.');

  const { path } = await params;
  // `..` would let a caller escape the /api/v1 prefix.
  if (
    path.some((part) => part === '.' || part === '..') ||
    SERVER_ONLY.has(path.join('/').toLowerCase())
  ) {
    return failure(404, 'Not found');
  }

  const token = await getFreshAccessToken();
  const headers = new Headers({ Accept: 'application/json', ...(await forwardedFor()) });
  const contentType = request.headers.get('content-type');
  if (contentType) headers.set('Content-Type', contentType);
  if (token) headers.set('Authorization', `Bearer ${token}`);

  const init: RequestInit & { duplex: 'half' } = {
    method: request.method,
    headers,
    // Streamed, so file uploads are not held in memory.
    body: request.body,
    duplex: 'half',
    cache: 'no-store',
  };

  let response: Response;
  try {
    const target = path.map(encodeURIComponent).join('/');
    response = await fetch(`${API_URL}/${target}${request.nextUrl.search}`, init);
  } catch {
    return failure(502, 'The server cannot be reached. Please try again.');
  }

  const responseHeaders = new Headers({
    'Cache-Control': 'no-store',
    // Uploaded files are served from here, so browsers must not guess their type.
    'X-Content-Type-Options': 'nosniff',
  });
  for (const name of ['content-type', 'content-disposition']) {
    const value = response.headers.get(name);
    if (value) responseHeaders.set(name, value);
  }
  const policy = downloadPolicy(response.headers.get('content-type'));
  if (policy) responseHeaders.set('Content-Security-Policy', policy);
  return new Response(response.body, { status: response.status, headers: responseHeaders });
}

export { forward as GET, forward as POST, forward as PATCH, forward as PUT, forward as DELETE };
