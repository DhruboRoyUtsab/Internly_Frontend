'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Bell, ChevronDown, Menu, X } from 'lucide-react';
import { useSession } from '@/components/session-provider';
import { buttonStyles } from '@/components/ui/button';
import { Avatar, Badge } from '@/components/ui/display';
import { Skeleton } from '@/components/ui/states';
import {
  adminNav,
  guestNav,
  recruiterMenu,
  recruiterNav,
  studentMenu,
  studentNav,
} from '@/config/navigation';
import { Logo } from './logo';
import { NavLink } from './nav-link';
import { SignOutButton } from './sign-out-button';

const byRole = {
  STUDENT: { nav: studentNav, menu: studentMenu },
  RECRUITER: { nav: recruiterNav, menu: recruiterMenu },
  ADMIN: { nav: guestNav, menu: adminNav },
};

/** Header for public, student and recruiter pages. Admin pages use the sidebar. */
export function SiteHeader() {
  const { user, loading } = useSession();
  const [open, setOpen] = useState(false);
  const { nav, menu } = user ? byRole[user.role] : { nav: guestNav, menu: [] };
  const close = () => setOpen(false);

  return (
    <header
      className="sticky top-0 z-20 border-b border-line bg-surface"
      onKeyDown={(event) => event.key === 'Escape' && close()}
    >
      <div className="mx-auto flex h-16 max-w-[1136px] items-center gap-4 px-4 lg:h-[72px] lg:gap-8">
        <div className="flex items-center gap-2">
          <Logo />
          {user?.role === 'RECRUITER' && <Badge tone="info">Recruiter</Badge>}
        </div>

        <nav aria-label="Main" className="hidden gap-1 lg:flex">
          {nav.map((item) => (
            <NavLink key={item.href} item={item} />
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-2 lg:gap-4">
          {loading ? (
            <Skeleton className="h-9 w-24 rounded-full" />
          ) : user ? (
            <>
              <Link
                href="/account/notifications"
                aria-label="Notifications"
                className="grid size-11 place-items-center rounded-full border border-line text-ink hover:bg-page"
              >
                <Bell className="size-[18px]" />
              </Link>
              <button
                type="button"
                aria-expanded={open}
                aria-controls="site-menu"
                onClick={() => setOpen((value) => !value)}
                className="flex min-h-11 items-center gap-2 rounded-full"
              >
                <Avatar name={user.fullName} />
                <span className="hidden text-body-s font-semibold lg:inline">{user.fullName}</span>
                <span className="sr-only lg:hidden">Menu</span>
                <ChevronDown aria-hidden className="size-4" />
              </button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className={buttonStyles({ variant: 'ghost', size: 'm', className: 'max-sm:px-2' })}
              >
                Sign in
              </Link>
              <Link
                href="/register"
                className={buttonStyles({ size: 'm', className: 'hidden sm:inline-flex' })}
              >
                Create free account
              </Link>
              <button
                type="button"
                aria-label={open ? 'Close menu' : 'Open menu'}
                aria-expanded={open}
                aria-controls="site-menu"
                onClick={() => setOpen((value) => !value)}
                className="grid size-11 place-items-center rounded-full lg:hidden"
              >
                {open ? <X className="size-5" /> : <Menu className="size-5" />}
              </button>
            </>
          )}
        </div>
      </div>

      {open && (
        <div className="mx-auto max-w-[1136px] lg:relative">
          <div
            id="site-menu"
            className="absolute right-0 left-0 flex flex-col gap-1 border-b border-line bg-surface p-4 shadow-overlay lg:right-4 lg:left-auto lg:mt-2 lg:w-[264px] lg:rounded-lg lg:border"
          >
            <nav aria-label="Main, small screens" className="flex flex-col gap-1 lg:hidden">
              {nav.map((item) => (
                <NavLink key={item.href} item={item} variant="side" onClick={close} />
              ))}
              {user && <hr className="my-2 border-line" />}
            </nav>
            {menu.map((item) => (
              <NavLink key={item.href} item={item} variant="side" onClick={close} />
            ))}
            {user ? (
              <>
                <hr className="my-2 border-line" />
                <SignOutButton />
              </>
            ) : (
              <Link
                href="/register"
                onClick={close}
                className={buttonStyles({ className: 'mt-2 sm:hidden' })}
              >
                Create free account
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
