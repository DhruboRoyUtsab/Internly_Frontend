import { describe, expect, it } from 'vitest';
import { browseFilters } from './filters';
import { closesToday, isClosed, placeOf } from './format';

describe('browseFilters', () => {
  it('reads what the API accepts', () => {
    expect(
      browseFilters.parse({ search: ' react ', workMode: 'REMOTE', sortBy: 'DEADLINE', page: '3' }),
    ).toEqual({ search: 'react', location: '', workMode: 'REMOTE', sortBy: 'DEADLINE', page: 3 });
  });

  it('drops anything a hand-edited URL should not send', () => {
    expect(
      browseFilters.parse({
        search: 'x'.repeat(101),
        location: ['Dhaka', 'Sylhet'],
        workMode: 'remote',
        sortBy: 'OLDEST',
        page: '0',
      }),
    ).toEqual({ search: '', location: '', workMode: '', sortBy: '', page: 1 });
  });
});

describe('internship dates and places', () => {
  const now = Date.parse('2026-12-10T10:00:00Z');

  it('knows when the deadline has passed', () => {
    expect(isClosed('2026-12-09T00:00:00Z', now)).toBe(true);
    expect(isClosed('2026-12-11T00:00:00Z', now)).toBe(false);
  });

  it('compares days in Bangladesh time', () => {
    expect(closesToday('2026-12-10T17:00:00Z', now)).toBe(true);
    expect(closesToday('2026-12-10T19:00:00Z', now)).toBe(false);
  });

  it('names the work mode when there is no location', () => {
    expect(placeOf({ location: null, workMode: 'REMOTE' })).toBe('Remote');
    expect(placeOf({ location: 'Dhaka', workMode: 'ONSITE' })).toBe('Dhaka');
  });
});
