import { z } from 'zod';
import type { PageMeta } from '@/lib/api/envelope';
import { isClosed } from './format';
import type { Visibility, WorkMode } from './types';

export type InternshipStatus = 'ACTIVE' | 'INACTIVE';

/** An internship as its recruiter or an admin gets it. */
export interface OwnInternship {
  id: string;
  title: string;
  companyName: string;
  description: string;
  location: string | null;
  workMode: WorkMode;
  duration: string | null;
  /** The API sends decimals as text, e.g. "15000.00". */
  stipend: string | number | null;
  openings: number;
  skills: string | null;
  status: InternshipStatus;
  visibility: Visibility;
  deadline: string;
}

export type ListedInternship = OwnInternship & { applicantCount: number };

export type InternshipListMeta = PageMeta & {
  summary: { all: number; open: number; closed: number; applicants: number };
};

/** Open means students can still apply. */
export function isOpen({ status, deadline }: OwnInternship, now = Date.now()): boolean {
  return status === 'ACTIVE' && !isClosed(deadline, now);
}

export const MANAGE_PAGE_SIZE = 10;

// Filters come from the URL, which anyone can edit. Anything unusable means "no filter".
export const manageFilters = z.object({
  q: z.string().trim().max(100).catch(''),
  workMode: z.enum(['', 'ONSITE', 'HYBRID', 'REMOTE']).catch(''),
  visibility: z.enum(['', 'STANDARD', 'PREMIUM_EXCLUSIVE']).catch(''),
  sortBy: z.enum(['', 'DEADLINE']).catch(''),
  page: z.coerce.number().int().min(1).max(100_000).catch(1),
});

export type ManageFilters = z.infer<typeof manageFilters>;

/** The API calls the text filter `search`; the pages keep it as `q`, like the admin pages. */
export function manageQuery({ q, page, ...rest }: ManageFilters): string {
  const values = { search: q, ...rest, page: String(page), limit: String(MANAGE_PAGE_SIZE) };
  return new URLSearchParams(Object.entries(values).filter(([, value]) => value)).toString();
}

/** The filters in use, for links that must keep them. */
export function activeFilters(filters: ManageFilters): Record<string, string> {
  return Object.fromEntries(
    Object.entries(filters)
      .filter(([key, value]) => key !== 'page' && value)
      .map(([key, value]) => [key, String(value)]),
  );
}
