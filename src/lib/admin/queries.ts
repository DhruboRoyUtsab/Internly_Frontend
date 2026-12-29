import 'server-only';
import { cache } from 'react';
import type { PageMeta } from '@/lib/api/envelope';
import { serverApi } from '@/lib/api/server';
import type { User } from '@/lib/auth/types';
import type { ProfileWithUser, VerificationWithUser } from '@/lib/student/types';
import { queryString } from './filters';

export const listUsers = (query: Record<string, string | number>) =>
  serverApi<{ items: User[]; meta: PageMeta }>(`/admin/users?${queryString(query)}`);

export async function countUsers(query: Record<string, string>): Promise<number> {
  return (await listUsers({ ...query, limit: 1 })).meta.total;
}

// The API has no pages for these two, so each request loads them once and shares them.
export const listVerifications = cache(() =>
  serverApi<VerificationWithUser[]>('/student-verification'),
);
export const listProfiles = cache(() => serverApi<ProfileWithUser[]>('/student-profile'));

/** For parts of a page that show their own error, so one failure does not replace the page. */
export async function orUndefined<T>(request: Promise<T>): Promise<T | undefined> {
  try {
    return await request;
  } catch (error) {
    console.error(error);
    return undefined;
  }
}
