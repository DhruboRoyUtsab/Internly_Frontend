import Link from 'next/link';
import { Logo } from './logo';

const columns = [
  {
    title: 'For students',
    links: [
      { label: 'Find internships', href: '/internships' },
      { label: 'My profile', href: '/student/profile' },
      { label: 'Student verification', href: '/student/verification' },
    ],
  },
  {
    title: 'For recruiters',
    links: [
      { label: 'Post an internship', href: '/recruiter/internships/new' },
      { label: 'Create recruiter account', href: '/register?role=recruiter' },
    ],
  },
  {
    title: 'Account',
    links: [{ label: 'Account settings', href: '/account' }],
  },
];

export function SiteFooter() {
  return (
    <footer className="border-t border-line bg-surface text-body-s">
      <div className="mx-auto grid max-w-[1136px] gap-8 px-4 py-12 sm:grid-cols-3 lg:grid-cols-[1fr_auto_auto_auto] lg:gap-16">
        <div className="flex flex-col gap-3 sm:col-span-3 lg:col-span-1">
          <Logo />
          <p className="max-w-80 text-caption">
            Internships for verified university students. Build a profile, prove you are a student,
            then apply.
          </p>
        </div>
        {columns.map(({ title, links }) => (
          <div key={title} className="flex flex-col gap-3">
            <h2 className="font-sans text-body-s font-semibold">{title}</h2>
            {links.map(({ label, href }) => (
              <Link key={href} href={href} className="text-caption hover:text-ink">
                {label}
              </Link>
            ))}
          </div>
        ))}
      </div>
      <div className="border-t border-line">
        <p className="mx-auto max-w-[1136px] px-4 py-5 text-note text-caption">© 2026 Internly</p>
      </div>
    </footer>
  );
}
