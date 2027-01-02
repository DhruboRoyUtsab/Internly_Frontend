import { z } from 'zod';
import type { PageMeta } from '@/lib/api/envelope';
import type { ProfileWithUser } from '@/lib/student/types';

// Filters come from the URL, which anyone can edit. Anything unusable falls back to "no filter".

const q = z.string().trim().max(100).catch('');
const page = z.coerce.number().int().min(1).max(100_000).catch(1);

export const userFilters = z.object({
  q,
  role: z.enum(['', 'STUDENT', 'RECRUITER', 'ADMIN']).catch(''),
  status: z.enum(['', 'ACTIVE', 'SUSPENDED']).catch(''),
  page,
});

export const requestFilters = z.object({
  status: z.enum(['', 'PENDING', 'APPROVED', 'REJECTED']).catch(''),
  page,
});

export const profileFilters = z.object({ q, page });

export const subscriptionFilters = z.object({
  status: z.enum(['', 'ACTIVE', 'PAST_DUE', 'CANCELED', 'EXPIRED', 'INCOMPLETE']).catch(''),
  page,
});

export const paymentFilters = z.object({
  status: z
    .enum(['', 'SUCCEEDED', 'FAILED', 'REFUNDED', 'PARTIALLY_REFUNDED', 'PENDING'])
    .catch(''),
  page,
});

/** What the API writes to the audit log about. */
export const auditEntities = {
  User: 'Users',
  StudentProfile: 'Student profiles',
  StudentVerification: 'Verifications',
  Subscription: 'Subscriptions',
  Payment: 'Payments',
  Internship: 'Internship insights',
  Recommendation: 'Recommendations',
};

export const auditFilters = z.object({
  q,
  entity: z.enum(['', ...(Object.keys(auditEntities) as (keyof typeof auditEntities)[])]).catch(''),
  page,
});

/** Leaves out empty values; the API refuses `role=`. */
export function queryString(values: Record<string, string | number>): string {
  return new URLSearchParams(
    Object.entries(values)
      .filter(([, value]) => value !== '')
      .map(([key, value]) => [key, String(value)]),
  ).toString();
}

export const PAGE_SIZE = 10;

/** One page of a list the API returns whole. */
export function paginate<T>(list: T[], page: number): { items: T[]; meta: PageMeta } {
  return {
    items: list.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE),
    meta: {
      page,
      limit: PAGE_SIZE,
      total: list.length,
      totalPages: Math.max(1, Math.ceil(list.length / PAGE_SIZE)),
    },
  };
}

export function searchProfiles(profiles: ProfileWithUser[], text: string): ProfileWithUser[] {
  const needle = text.toLowerCase();
  return profiles.filter(({ user, institution }) =>
    [user?.fullName, user?.email, institution].some((value) =>
      value?.toLowerCase().includes(needle),
    ),
  );
}
