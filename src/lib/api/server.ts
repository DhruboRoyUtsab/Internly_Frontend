import 'server-only';
import { cookies } from 'next/headers';
import { ACCESS_COOKIE, API_URL } from '@/lib/auth/tokens';
import { readEnvelope, type Envelope } from './envelope';
import { forwardedFor } from './forwarded';

type Options = Omit<RequestInit, 'body'> & { body?: unknown };

function send(path: string, { body, headers, ...init }: Options, token?: string) {
  return fetch(`${API_URL}${path}`, {
    ...init,
    headers: {
      ...(body !== undefined && { 'Content-Type': 'application/json' }),
      ...(token && { Authorization: `Bearer ${token}` }),
      ...headers,
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
}

/**
 * Calls the API as the signed-in user, from Server Components and Server Actions.
 * Never cached, so one user's data cannot reach another. Makes the route dynamic (SSR).
 */
export async function serverApiWithMeta<T, M = unknown>(
  path: `/${string}`,
  options: Options = {},
): Promise<Envelope<T, M>> {
  const token = (await cookies()).get(ACCESS_COOKIE)?.value;
  // The API limits guests by address, so it needs theirs instead of this server's.
  const headers = { ...(await forwardedFor()), ...options.headers };
  return readEnvelope<T, M>(await send(path, { ...options, headers, cache: 'no-store' }, token));
}

export async function serverApi<T>(path: `/${string}`, options?: Options): Promise<T> {
  return (await serverApiWithMeta<T>(path, options)).data;
}

/**
 * Calls the API as a guest. Safe for static pages:
 * pass `next: { revalidate: 60 }` to cache the result.
 */
export async function publicApiWithMeta<T, M = unknown>(
  path: `/${string}`,
  options: Options = {},
): Promise<Envelope<T, M>> {
  return readEnvelope<T, M>(await send(path, options));
}

export async function publicApi<T>(path: `/${string}`, options?: Options): Promise<T> {
  return (await publicApiWithMeta<T>(path, options)).data;
}
