'use client';

import { useState, type ReactNode } from 'react';
import Link from 'next/link';
import { Menu, X } from 'lucide-react';
import { Avatar, Badge } from '@/components/ui/display';
import { adminNav } from '@/config/navigation';
import type { User } from '@/lib/auth/types';
import { cn } from '@/lib/cn';
import { Logo } from './logo';
import { NavLink } from './nav-link';
import { SignOutButton } from './sign-out-button';

/** Sidebar on desktop; a top bar with a menu button on smaller screens. */
export function AdminSidebar({ user, pending }: { user: User; pending: ReactNode }) {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <aside className="sticky top-0 z-20 flex flex-col border-b border-line bg-surface lg:h-dvh lg:w-[264px] lg:shrink-0 lg:border-r lg:border-b-0">
      <div className="flex h-16 shrink-0 items-center gap-2 px-4 lg:h-20 lg:px-7">
        <Logo />
        <Badge tone="primary">Admin</Badge>
        <button
          type="button"
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
          aria-controls="admin-menu"
          onClick={() => setOpen((value) => !value)}
          className="ml-auto grid size-11 place-items-center rounded-full lg:hidden"
        >
          {open ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
      </div>
      <div
        id="admin-menu"
        className={cn(
          'max-h-[calc(100dvh-64px)] flex-1 flex-col gap-1 overflow-y-auto px-4 pb-6 lg:flex lg:max-h-none',
          open ? 'flex' : 'hidden',
        )}
      >
        <nav aria-label="Admin" className="flex flex-1 flex-col gap-1">
          {adminNav.map((item) => (
            <NavLink
              key={item.href}
              item={item}
              variant="side"
              onClick={close}
              end={item.href === '/admin/verifications' && pending}
            />
          ))}
        </nav>
        <hr className="my-2 border-line" />
        <Link
          href="/admin/account"
          onClick={close}
          className="flex items-center gap-3 rounded-md p-3 hover:bg-page"
        >
          <Avatar name={user.fullName} />
          <span className="min-w-0">
            <span className="block truncate text-body-s font-semibold">{user.fullName}</span>
            <span className="block truncate text-note text-caption">{user.email}</span>
          </span>
        </Link>
        <SignOutButton />
      </div>
    </aside>
  );
}
