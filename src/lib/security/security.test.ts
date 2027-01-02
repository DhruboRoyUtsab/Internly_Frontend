import { describe, expect, it } from 'vitest';
import { contentSecurityPolicy, downloadPolicy } from './headers';
import { isTrustedRequest } from './same-origin';

const trusts = (method: string, headers: Record<string, string> = {}) =>
  isTrustedRequest({ method, headers: new Headers(headers) });

describe('isTrustedRequest', () => {
  it('lets anyone read, since other websites cannot see the answer', () => {
    expect(trusts('GET', { 'sec-fetch-site': 'cross-site' })).toBe(true);
  });

  it('accepts changes from our own pages only', () => {
    expect(trusts('POST', { 'sec-fetch-site': 'same-origin' })).toBe(true);
    for (const site of ['cross-site', 'same-site', 'none']) {
      expect(trusts('DELETE', { 'sec-fetch-site': site })).toBe(false);
    }
  });

  it('compares the origin when the browser does not send Sec-Fetch-Site', () => {
    const host = 'internly.test';
    const origin = `https://${host}`;
    expect(trusts('POST', { host, origin })).toBe(true);
    expect(trusts('POST', { host, origin: 'https://evil.test' })).toBe(false);
    expect(trusts('POST', { host, origin: 'null' })).toBe(false);
    expect(trusts('POST', { host: 'web:3001', 'x-forwarded-host': host, origin })).toBe(true);
    expect(trusts('POST', { host })).toBe(true);
  });
});

describe('security headers', () => {
  it('allows eval in development only', () => {
    expect(contentSecurityPolicy(true)).toContain("'unsafe-eval'");
    expect(contentSecurityPolicy(false)).not.toContain("'unsafe-eval'");
  });

  it('sandboxes everything from the API except PDFs', () => {
    expect(downloadPolicy('text/html; charset=utf-8')).toContain('sandbox');
    expect(downloadPolicy(null)).toContain('sandbox');
    expect(downloadPolicy('application/pdf')).toBeNull();
  });
});
