/** Shapes returned by the NestJS TransformInterceptor and AllExceptionsFilter. */

export interface PageMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface Envelope<T, M = unknown> {
  data: T;
  meta: M;
}

export class ApiError extends Error {
  constructor(
    readonly status: number,
    /** One entry per problem; validation errors (400) can carry several. */
    readonly messages: string[],
  ) {
    super(messages[0] ?? 'Something went wrong. Please try again.');
    this.name = 'ApiError';
  }
}

/** Unwraps a successful response, or throws an ApiError. */
export async function readEnvelope<T, M = unknown>(response: Response): Promise<Envelope<T, M>> {
  const body = await response.json().catch(() => null);

  if (!response.ok) {
    const message: unknown = body?.message;
    const messages = Array.isArray(message)
      ? message.map(String)
      : typeof message === 'string'
        ? [message]
        : [];
    throw new ApiError(response.status, messages);
  }

  return { data: body?.data as T, meta: body?.meta as M };
}
