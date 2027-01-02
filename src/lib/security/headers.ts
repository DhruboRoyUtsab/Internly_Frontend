/** Security headers for every response. Used by next.config.ts. */

/**
 * Inline scripts stay allowed because Next.js writes them into static pages, and a nonce
 * would force every page to render per request. Scripts from other websites, framing,
 * and sending forms or data to other websites are blocked.
 */
export function contentSecurityPolicy(isDev: boolean): string {
  return [
    "default-src 'self'",
    // React uses eval for its error messages in development only.
    `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ''}`,
    "style-src 'self' 'unsafe-inline'",
    // A recruiter's photo can be a link to any website.
    "img-src 'self' data: blob: https: http:",
    "font-src 'self'",
    "connect-src 'self'",
    "object-src 'none'",
    "frame-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
  ].join('; ');
}

export const securityHeaders = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  // For browsers that do not know frame-ancestors.
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
  { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
  // Browsers ignore this over plain http, so local development is not affected.
  { key: 'Strict-Transport-Security', value: 'max-age=31536000' },
];

/**
 * For files and data passed on from the API: if one is ever a web page, it cannot run
 * scripts or act as this website. PDFs are left out, since Chrome does not open a
 * sandboxed PDF.
 */
export function downloadPolicy(contentType: string | null): string | null {
  const type = contentType?.split(';')[0].trim().toLowerCase();
  return type === 'application/pdf' ? null : "default-src 'none'; frame-ancestors 'none'; sandbox";
}
