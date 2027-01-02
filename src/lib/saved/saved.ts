import { z } from 'zod';
import { workModes } from '@/lib/applications/status';
import type { InternshipSummary } from '@/lib/applications/types';
import type { SavedSearchValues } from '@/lib/validation/saved-search';
import type { SearchFilters } from './types';

/** The two lists on the Saved page, and the page number. Read from the URL. */
export const savedFilters = z.object({
  tab: z.enum(['', 'searches']).catch(''),
  page: z.coerce.number().int().min(1).max(100_000).catch(1),
});

/** Students can no longer apply: the deadline passed or the recruiter closed it. */
export function isClosed(
  { deadline, status }: Pick<InternshipSummary, 'deadline' | 'status'>,
  now = Date.now(),
): boolean {
  return status === 'INACTIVE' || new Date(deadline).getTime() < now;
}

export const sortLabels = { NEWEST: 'Newest', DEADLINE: 'Closing soon' };

// Searches saved before the API checked filters can hold anything.
const text = z.string().trim().optional().catch(undefined);
const knownFilters = z.object({
  search: text,
  location: text,
  workMode: z.enum(['ONSITE', 'REMOTE', 'HYBRID']).optional().catch(undefined),
  sortBy: z.enum(['NEWEST', 'DEADLINE']).optional().catch(undefined),
});

/** What the search looks for, in a few words each. */
export function filterChips(filters: SearchFilters): string[] {
  const { search, location, workMode, sortBy } = knownFilters.parse(filters);
  return [search, location, workMode && workModes[workMode], sortBy && sortLabels[sortBy]].filter(
    (chip) => !!chip,
  ) as string[];
}

/** Values for the form. A new search starts with alerts on. */
export function toFormValues(search?: {
  name: string;
  filters: SearchFilters;
  alertEnabled: boolean;
}): SavedSearchValues {
  const filters = knownFilters.parse(search?.filters ?? {});
  return {
    name: search?.name ?? '',
    search: filters.search ?? '',
    location: filters.location ?? '',
    workMode: filters.workMode ?? '',
    sortBy: filters.sortBy ?? 'NEWEST',
    alertEnabled: search?.alertEnabled ?? true,
  };
}

/** Body for the API, which refuses empty filters. */
export function toRequest({ name, alertEnabled, ...filters }: SavedSearchValues) {
  return { name, alertEnabled, filters: withoutEmpty(filters) };
}

/** The internship list with this search. It uses the same parameter names as the API. */
export function searchHref(filters: SearchFilters): string {
  const query = new URLSearchParams(withoutEmpty(knownFilters.parse(filters)));
  return query.size > 0 ? `/internships?${query}` : '/internships';
}

const withoutEmpty = (values: Record<string, string | undefined>) =>
  Object.fromEntries(Object.entries(values).filter(([, value]) => value)) as Record<string, string>;
