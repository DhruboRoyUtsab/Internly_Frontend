'use client';

import type { ComponentProps, ReactNode } from 'react';
import { useSession } from '@/components/session-provider';
import { PageHeading } from '@/components/ui/display';
import { studentMenu } from '@/config/navigation';
import type { Role } from '@/lib/auth/types';
import { NavLink } from './nav-link';
import { SignOutButton } from './sign-out-button';

/**
 * Heading and body of a page about the user: profile, verification, settings.
 * On large screens students also get a side menu. Pass `role` when the page knows it;
 * without it the menu waits for the browser's own session check.
 */
export function PersonalPage({
  role,
  children,
  ...heading
}: ComponentProps<typeof PageHeading> & { role?: Role; children: ReactNode }) {
  const { user } = useSession();
  return (
    <>
      <PageHeading {...heading} />
      <div className="flex items-start gap-6">
        {(role ?? user?.role) === 'STUDENT' && (
          <aside className="hidden w-[264px] shrink-0 flex-col gap-1 rounded-lg border border-line bg-surface p-4 shadow-card lg:flex">
            <nav aria-label="Your account" className="flex flex-col gap-1">
              {studentMenu.map((item) => (
                <NavLink key={item.href} item={item} variant="side" />
              ))}
            </nav>
            <hr className="my-2 border-line" />
            <SignOutButton />
          </aside>
        )}
        <div className="flex min-w-0 flex-1 flex-col gap-5">{children}</div>
      </div>
    </>
  );
}
