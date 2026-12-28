import 'server-only';
import { headers } from 'next/headers';

/**
 * Passes the visitor's address on to the API. Without it every visitor would share the
 * address of this server, and one person's failed logins would rate-limit everyone.
 */
export async function forwardedFor(): Promise<Record<string, string>> {
  const address = (await headers()).get('x-forwarded-for');
  return address ? { 'X-Forwarded-For': address } : {};
}
