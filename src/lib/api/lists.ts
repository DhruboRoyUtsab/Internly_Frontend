import 'server-only';
import { ApiError, type PageMeta } from './envelope';
import { serverApi } from './server';

/** Null when it does not exist, is not the user's, or the id in the URL is not an id. */
export async function orNull<T>(request: Promise<T>): Promise<T | null> {
  try {
    return await request;
  } catch (error) {
    if (error instanceof ApiError && [400, 403, 404].includes(error.status)) return null;
    throw error;
  }
}

export type ListQuery = { page: number; limit: number };

/** One page of a list. Null when the user may not see it. Filters set to "" are left out. */
export async function getList<T>(
  path: `/${string}`,
  query: ListQuery & Record<string, string | number>,
): Promise<{ items: T[]; meta: PageMeta } | null> {
  const params = new URLSearchParams(
    Object.entries(query)
      .filter(([, value]) => value !== '')
      .map(([key, value]) => [key, String(value)]),
  );
  const result = await orNull(serverApi<{ items: T[] } & PageMeta>(`${path}?${params}`));
  if (!result) return null;
  const { items, ...meta } = result;
  return { items, meta };
}

/** Every item, for totals. Loads the pages after the first one at the same time. */
export async function getAllOwn<T>(path: `/${string}`): Promise<T[]> {
  const load = (page: number) => getOwnList<T>(path, { page, limit: 100 });
  const { items, meta } = await load(1);
  const rest = Array.from({ length: Math.max(0, meta.totalPages - 1) }, (_, index) =>
    load(index + 2),
  );
  return [items, ...(await Promise.all(rest)).map((list) => list.items)].flat();
}

/**
 * For lists that belong to the student's profile. The API answers 403 once an admin
 * deleted the profile; there is nothing to list then.
 */
export async function getOwnList<T>(...args: Parameters<typeof getList>) {
  const none = { page: 1, limit: args[1].limit, total: 0, totalPages: 0 };
  return (await getList<T>(...args)) ?? { items: [], meta: none };
}
