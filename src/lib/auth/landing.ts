import type { Role } from './types';

const home: Record<Role, string> = {
  STUDENT: '/student/profile',
  RECRUITER: '/recruiter/internships',
  ADMIN: '/admin/users',
};

const area = /^\/(student|recruiter|admin)(\/|$)/;

/**
 * Where to go after sign-in: the page the user first asked for (`next`), or their own
 * start page. `next` comes from the URL, so other websites and other roles' pages are
 * ignored.
 */
export function landingPath(role: Role, next?: string | null): string {
  if (!next?.startsWith('/')) return home[role];

  // The URL parser treats "//evil.com" and "/\evil.com" as other websites, as browsers do.
  const base = 'http://internly.invalid';
  const url = URL.canParse(next, base) ? new URL(next, base) : null;
  if (url?.origin !== base) return home[role];

  const owner = area.exec(url.pathname)?.[1];
  if (owner && owner !== role.toLowerCase()) return home[role];
  return url.pathname + url.search;
}
