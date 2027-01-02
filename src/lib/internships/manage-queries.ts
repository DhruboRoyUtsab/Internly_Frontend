import 'server-only';
import { serverApi, serverApiWithMeta } from '@/lib/api/server';
import { ApiError } from '@/lib/api/envelope';
import {
  manageQuery,
  type InternshipListMeta,
  type ListedInternship,
  type ManageFilters,
  type OwnInternship,
} from './manage';

async function list(path: '/internships' | '/internships/mine', filters: ManageFilters) {
  const { data, meta } = await serverApiWithMeta<ListedInternship[], InternshipListMeta>(
    `${path}?${manageQuery(filters)}`,
  );
  return { items: data, meta };
}

export const listMyInternships = (filters: ManageFilters) => list('/internships/mine', filters);

/** Admin only. */
export const listAllInternships = (filters: ManageFilters) => list('/internships', filters);

/** Null when it does not exist or belongs to another recruiter. */
export async function getOwnInternship(id: string): Promise<OwnInternship | null> {
  try {
    return await serverApi<OwnInternship>(`/internships/${encodeURIComponent(id)}`);
  } catch (error) {
    if (error instanceof ApiError && [400, 403, 404].includes(error.status)) return null;
    throw error;
  }
}
