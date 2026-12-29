import { describe, expect, it } from 'vitest';
import { savedSearchSchema } from '@/lib/validation/saved-search';
import { filterChips, isClosed, savedFilters, searchHref, toFormValues, toRequest } from './saved';
import type { SearchFilters } from './types';

describe('saved searches', () => {
  it('lists the filters in words', () => {
    const filters: SearchFilters = { search: 'Data', workMode: 'REMOTE', sortBy: 'NEWEST' };
    expect(filterChips(filters)).toEqual(['Data', 'Remote', 'Newest']);
    expect(filterChips({})).toEqual([]);
  });

  it('ignores filters the site does not know', () => {
    const old = { search: 5, workMode: 'MOON', stipend: 'high' } as unknown as SearchFilters;
    expect(filterChips(old)).toEqual([]);
    expect(searchHref(old)).toBe('/internships');
  });

  it('opens the internship list with the same filters', () => {
    expect(searchHref({ search: 'C++ & Go', sortBy: 'DEADLINE' })).toBe(
      '/internships?search=C%2B%2B+%26+Go&sortBy=DEADLINE',
    );
  });

  it('sends only the filters that are used', () => {
    const values = { ...toFormValues(), name: 'Any job' };
    expect(toRequest(values)).toEqual({
      name: 'Any job',
      alertEnabled: true,
      filters: { sortBy: 'NEWEST' },
    });
  });

  it('checks the same limits as the API', () => {
    const valid = (change: object) =>
      savedSearchSchema.safeParse({ ...toFormValues(), name: 'A', ...change }).success;
    expect(valid({})).toBe(true);
    expect(valid({ name: '   ' })).toBe(false);
    expect(valid({ name: 'a'.repeat(101) })).toBe(false);
    expect(valid({ search: 'a'.repeat(101) })).toBe(false);
    expect(valid({ location: 'a'.repeat(100) })).toBe(true);
  });
});

it('knows when an internship no longer takes applications', () => {
  const now = Date.parse('2026-12-01T00:00:00Z');
  const deadline = '2026-12-02T00:00:00Z';
  expect(isClosed({ deadline, status: 'ACTIVE' }, now)).toBe(false);
  expect(isClosed({ deadline, status: 'INACTIVE' }, now)).toBe(true);
  expect(isClosed({ deadline: '2026-11-30T00:00:00Z', status: 'ACTIVE' }, now)).toBe(true);
});

it('reads the tab from the URL', () => {
  expect(savedFilters.parse({ tab: 'searches', page: '2' })).toEqual({ tab: 'searches', page: 2 });
  expect(savedFilters.parse({ tab: 'other', page: '-1' })).toEqual({ tab: '', page: 1 });
});
