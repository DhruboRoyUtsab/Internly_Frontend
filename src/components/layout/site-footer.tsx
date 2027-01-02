'use client';

import Link from 'next/link';
import { useSession } from '@/components/session-provider';
import { footerColumns } from '@/lib/footer';
import { Logo } from './logo';

export function SiteFooter() {
  const { user } = useSession();
  return (
    <footer className="border-t border-line bg-surface text-body-s">
      <div className="mx-auto grid max-w-[1136px] gap-8 px-4 py-12 sm:grid-cols-3 lg:auto-cols-auto lg:grid-flow-col lg:grid-cols-[1fr] lg:gap-16">
        <div className="flex flex-col gap-3 sm:col-span-3 lg:col-span-1">
          <Logo />
          <p className="max-w-80 text-caption">
            Internships for verified university students. Build a profile, prove you are a student,
            then apply.
          </p>
        </div>
        {footerColumns(user?.role).map(({ title, links }) => (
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
