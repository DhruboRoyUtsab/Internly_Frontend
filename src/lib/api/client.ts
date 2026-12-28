import { readEnvelope, type Envelope } from './envelope';

type Options = Omit<RequestInit, 'body'> & {
  /** Plain objects are sent as JSON; FormData (file uploads) is sent as is. */
  body?: unknown;
};

/**
 * Calls the NestJS API from Client Components.
 * Requests go through /api/backend, which adds the token from the httpOnly cookie.
 */
export async function apiWithMeta<T, M = unknown>(
  path: `/${string}`,
  { body, headers, ...init }: Options = {},
): Promise<Envelope<T, M>> {
  const isForm = body instanceof FormData;
  const response = await fetch(`/api/backend${path}`, {
    ...init,
    headers: {
      ...(body !== undefined && !isForm && { 'Content-Type': 'application/json' }),
      ...headers,
    },
    body: body === undefined ? undefined : isForm ? body : JSON.stringify(body),
  });
  return readEnvelope<T, M>(response);
}

export async function api<T>(path: `/${string}`, options?: Options): Promise<T> {
  return (await apiWithMeta<T>(path, options)).data;
}
