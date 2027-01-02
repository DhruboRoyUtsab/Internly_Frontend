import 'server-only';
import { unstable_rethrow } from 'next/navigation';
import { cache } from 'react';
import type { PageMeta } from '@/lib/api/envelope';
import { serverApi, serverApiWithMeta } from '@/lib/api/server';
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

/** Active, and the deadline has not passed. */
export async function countOpenInternships(): Promise<number> {
  const { meta } = await serverApiWithMeta<unknown, PageMeta>('/public/internships?limit=1');
  return meta.total;
}

// The last six months, oldest first; months without any are zero. `month` is "2026-11".
export const getSignUps = () =>
  serverApi<{ month: string; count: number }[]>('/admin/dashboard/sign-ups');
/** One series per currency; none before the first payment. */
export const getRevenue = cache(() =>
  serverApi<{ currency: string; months: { month: string; amount: number }[] }[]>(
    '/admin/dashboard/revenue',
  ),
);

/** For parts of a page that show their own error, so one failure does not replace the page. */
export async function orUndefined<T>(request: Promise<T>): Promise<T | undefined> {
  try {
    return await request;
  } catch (error) {
    // Next.js throws too, e.g. to redirect or to stop prerendering. Those are not failures.
    unstable_rethrow(error);
    console.error(error);
    return undefined;
  }
}
