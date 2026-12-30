import 'server-only';
import { cache } from 'react';
import { ApiError, type PageMeta } from '@/lib/api/envelope';
import { publicApiWithMeta, serverApi, serverApiWithMeta } from '@/lib/api/server';
import type { Access, PublicInternship } from './types';

type ListMeta = PageMeta & { access: Access };

/**
 * One page of open internships, as the signed-in user may see them. `query` is the query
 * string, so that two parts of a page asking for the same thing share one request.
 */
export const browseInternships = cache(async (query: string) => {
  const path = `/public/internships?${query}` as const;
  try {
    return await serverApiWithMeta<PublicInternship[], ListMeta>(path);
  } catch (error) {
    // A token the API no longer accepts: show what a guest sees.
    if (!(error instanceof ApiError && error.status === 401)) throw error;
    return publicApiWithMeta<PublicInternship[], ListMeta>(path, { cache: 'no-store' });
  }
});

/** Null when there is no such open internship, or the id in the URL is not an id. */
export const getInternship = cache(async (id: string) => {
  const path = `/public/internships/${encodeURIComponent(id)}` as const;
  type Result = { access: Access; internship: PublicInternship };
  try {
    try {
      return await serverApi<Result>(path);
    } catch (error) {
      if (!(error instanceof ApiError && error.status === 401)) throw error;
      return (await publicApiWithMeta<Result>(path, { cache: 'no-store' })).data;
    }
  } catch (error) {
    if (error instanceof ApiError && [400, 404].includes(error.status)) return null;
    throw error;
  }
});

/**
 * The newest internships for the static home page, rebuilt at most once a minute.
 * Empty when the API cannot be reached, such as while the site is being built.
 */
export async function latestInternships(): Promise<PublicInternship[]> {
  try {
    const { data } = await publicApiWithMeta<PublicInternship[]>('/public/internships?limit=4', {
      next: { revalidate: 60 },
    });
    return data;
  } catch (error) {
    console.error('Could not load the latest internships', error);
    return [];
  }
}
