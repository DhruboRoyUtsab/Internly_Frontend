'use client';

import Link from 'next/link';
import { Bell } from 'lucide-react';
import { useUnreadCount } from '@/hooks/use-unread-count';

export function NotificationBell() {
  const count = useUnreadCount();
  return (
    <Link
      href="/account/notifications"
      aria-label={count > 0 ? `Notifications, ${count} unread` : 'Notifications'}
      className="relative grid size-11 place-items-center rounded-full border border-line text-ink hover:bg-page"
    >
      <Bell className="size-[18px]" />
      {count > 0 && (
        <span
          aria-hidden
          className="absolute -top-1 -right-1 grid h-5 min-w-5 place-items-center rounded-full bg-warning px-1 text-note-s font-semibold text-surface"
        >
          {count > 99 ? '99+' : count}
        </span>
      )}
    </Link>
  );
}
