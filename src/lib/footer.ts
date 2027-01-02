import type { Role } from '@/lib/auth/types';

type Viewer = Role | 'GUEST';

const columns: {
  title: string;
  links: { label: string; href: string; for: Viewer[] }[];
}[] = [
  {
    title: 'For students',
    links: [
      {
        label: 'Find internships',
        href: '/internships',
        for: ['GUEST', 'STUDENT', 'RECRUITER', 'ADMIN'],
      },
      { label: 'My profile', href: '/student/profile', for: ['GUEST', 'STUDENT'] },
      { label: 'Student verification', href: '/student/verification', for: ['GUEST', 'STUDENT'] },
    ],
  },
  {
    title: 'For recruiters',
    links: [
      {
        label: 'Post an internship',
        href: '/recruiter/internships/new',
        for: ['GUEST', 'RECRUITER'],
      },
      { label: 'Create recruiter account', href: '/register/recruiter', for: ['GUEST'] },
    ],
  },
  {
    title: 'Account',
    links: [
      {
        label: 'Account settings',
        href: '/account',
        for: ['GUEST', 'STUDENT', 'RECRUITER', 'ADMIN'],
      },
    ],
  },
];

/** Only links the visitor can open. Guests see them all, and sign in on the way. */
export function footerColumns(role: Role | undefined) {
  const viewer = role ?? 'GUEST';
  return columns
    .map(({ title, links }) => ({
      title,
      links: links.filter((link) => link.for.includes(viewer)),
    }))
    .filter(({ links }) => links.length > 0);
}
