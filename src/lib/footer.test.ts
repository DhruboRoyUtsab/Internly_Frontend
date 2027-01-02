import { expect, it } from 'vitest';
import { footerColumns } from './footer';
import type { Role } from './auth/types';

const links = (role?: Role) =>
  footerColumns(role).flatMap((column) => column.links.map(({ href }) => href));

it('leaves out footer links that lead to "not allowed"', () => {
  expect(links('STUDENT').filter((href) => href.startsWith('/recruiter'))).toEqual([]);
  expect(links('RECRUITER').filter((href) => href.startsWith('/student'))).toEqual([]);
  expect(links('ADMIN')).toEqual(['/internships', '/account']);
  expect(footerColumns('ADMIN').map(({ title }) => title)).not.toContain('For recruiters');
});

it('shows guests everything, because they sign in on the way', () => {
  expect(links()).toEqual(
    expect.arrayContaining([
      '/student/profile',
      '/recruiter/internships/new',
      '/register/recruiter',
    ]),
  );
});
