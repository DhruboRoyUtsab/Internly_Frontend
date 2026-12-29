import { describe, expect, it } from 'vitest';
import type { ProfileWithUser } from '@/lib/student/types';
import { reviewSchema } from '@/lib/validation/review';
import {
  paginate,
  profileFilters,
  queryString,
  requestFilters,
  searchProfiles,
  userFilters,
} from './filters';

describe('filters from the URL', () => {
  it('reads good values', () => {
    expect(
      userFilters.parse({ q: ' ab ', role: 'RECRUITER', status: 'SUSPENDED', page: '3' }),
    ).toEqual({ q: 'ab', role: 'RECRUITER', status: 'SUSPENDED', page: 3 });
  });

  it('ignores missing and unusable ones, which the API would refuse', () => {
    const none = { q: '', role: '', status: '', page: 1 };
    expect(userFilters.parse({})).toEqual(none);
    expect(
      userFilters.parse({ q: 'a'.repeat(101), role: 'BOSS', status: ['ACTIVE', 'X'], page: '-1' }),
    ).toEqual(none);
    for (const page of ['0', '1.5', 'x', '1e300', ['1', '2']]) {
      expect(profileFilters.parse({ page }).page).toBe(1);
    }
    expect(requestFilters.parse({ status: 'pending' }).status).toBe('');
  });

  it('leaves empty values out of the query', () => {
    expect(queryString({ q: 'a b&c', role: '', page: 2 })).toBe('q=a+b%26c&page=2');
  });
});

describe('paginate', () => {
  const list = Array.from({ length: 21 }, (_, index) => index);

  it('cuts one page and counts them all', () => {
    expect(paginate(list, 3)).toEqual({
      items: [20],
      meta: { page: 3, limit: 10, total: 21, totalPages: 3 },
    });
  });

  it('is empty past the end, and has one page when the list is empty', () => {
    expect(paginate(list, 4).items).toEqual([]);
    expect(paginate([], 1).meta).toMatchObject({ total: 0, totalPages: 1 });
  });
});

it('finds profiles by name, email or institution, and survives hidden accounts', () => {
  const profile = (id: string, institution: string | null, user: object | null) =>
    ({ id, institution, user }) as ProfileWithUser;
  const profiles = [
    profile('a', 'AIUB', { fullName: 'Bishal Paul', email: 'b@x.test' }),
    profile('b', null, { fullName: 'Adib', email: 'adib@aiub.edu' }),
    profile('c', 'BRAC University', null),
  ];
  const ids = (text: string) => searchProfiles(profiles, text).map((found) => found.id);
  expect(ids('aiub')).toEqual(['a', 'b']);
  expect(ids('PAUL')).toEqual(['a']);
  expect(ids('brac')).toEqual(['c']);
  expect(ids('nobody')).toEqual([]);
});

describe('reviewSchema', () => {
  const errors = (status: string, adminNote: string) =>
    reviewSchema.safeParse({ status, adminNote }).error?.issues.map((issue) => issue.path[0]);

  it('needs a reason only for a rejection', () => {
    expect(errors('APPROVED', '')).toBeUndefined();
    expect(errors('REJECTED', 'Too blurry')).toBeUndefined();
    expect(errors('REJECTED', '   ')).toEqual(['adminNote']);
  });

  it('limits the note like the API', () => {
    expect(errors('APPROVED', 'a'.repeat(255))).toBeUndefined();
    expect(errors('APPROVED', 'a'.repeat(256))).toEqual(['adminNote']);
    expect(errors('MAYBE', '')).toEqual(['status']);
  });
});
