const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);

/**
 * False when another website sent a request that could change something (CSRF). The
 * session cookies are SameSite=Lax, but that still lets in other subdomains and, on
 * localhost, other ports.
 */
export function isTrustedRequest({ method, headers }: Pick<Request, 'method' | 'headers'>) {
  if (SAFE_METHODS.has(method)) return true;

  const site = headers.get('sec-fetch-site');
  if (site) return site === 'same-origin';

  // Older browsers, and plain http. Programs that are not browsers send no Origin, and
  // they carry nobody else's cookies.
  const origin = headers.get('origin');
  if (!origin) return true;
  const host = headers.get('x-forwarded-host') ?? headers.get('host');
  return URL.canParse(origin) && new URL(origin).host === host;
}
