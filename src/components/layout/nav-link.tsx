'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';
import type { NavItem } from '@/config/navigation';
import { cn } from '@/lib/cn';

/** Header pill or sidebar row; highlights itself on the current page. */
export function NavLink({
  item: { label, href, icon: Icon },
  variant = 'pill',
  onClick,
  end,
}: {
  item: NavItem;
  variant?: 'pill' | 'side';
  onClick?: () => void;
  /** Shown at the right edge, e.g. a count. */
  end?: ReactNode;
}) {
  const pathname = usePathname();
  const isRoot = ['/', '/admin', '/student'].includes(href);
  const active = pathname === href || (!isRoot && pathname.startsWith(`${href}/`));

  return (
    <Link
      href={href}
      onClick={onClick}
      aria-current={active ? 'page' : undefined}
      className={cn(
        'flex items-center text-body-s font-medium transition-colors',
        variant === 'pill' ? 'rounded-full px-4 py-2' : 'h-11 gap-3 rounded-md px-3',
        active ? 'bg-primary-tint text-primary-dark' : 'text-ink-2 hover:bg-page',
      )}
    >
      {Icon && (
        <Icon
          aria-hidden
          className={cn('size-[18px] shrink-0', active ? 'text-primary' : 'text-caption')}
        />
      )}
      {label}
      {end && <span className="ml-auto">{end}</span>}
    </Link>
  );
}
