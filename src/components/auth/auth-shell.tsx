import type { ReactNode } from 'react';
import Link from 'next/link';
import type { LucideIcon } from 'lucide-react';
import { Logo } from '@/components/layout/logo';
import { cn } from '@/lib/cn';

export const textLink = 'rounded-sm font-semibold text-primary hover:underline';

/** Grey question followed by a link, e.g. "New here? Create a free account". */
export function LinkRow({ text, children }: { text: string; children: ReactNode }) {
  return (
    <p className="text-center text-body-s text-caption">
      {text} {children}
    </p>
  );
}

/** Frame shared by every auth screen: one card on a blue page. */
export function AuthShell({
  top,
  children,
}: {
  /** Link in the top right corner. */
  top?: { text: string; label: string; href: string };
  children: ReactNode;
}) {
  return (
    <div className="flex min-h-dvh flex-col bg-primary">
      <header className="flex h-[72px] shrink-0 items-center justify-between gap-4 px-4 lg:px-10">
        <Logo onPrimary />
        {top && (
          <p className="text-body-s text-primary-tint">
            {top.text}{' '}
            <Link
              href={top.href}
              className="rounded-sm font-semibold text-surface outline-surface hover:underline"
            >
              {top.label}
            </Link>
          </p>
        )}
      </header>
      <div className="flex flex-1 flex-col items-center px-4 pb-10 sm:justify-center">
        <main className="flex w-full max-w-[480px] flex-col gap-6 rounded-lg bg-surface px-5 py-6 shadow-edge sm:p-10 sm:shadow-edge-lg">
          {children}
        </main>
      </div>
    </div>
  );
}

export function AuthHeading({
  icon: Icon,
  tone = 'primary',
  title,
  children,
}: {
  icon?: LucideIcon;
  tone?: 'primary' | 'success';
  title: string;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-6">
      {Icon && (
        <span
          className={cn(
            'grid size-14 place-items-center rounded-lg',
            tone === 'success' ? 'bg-success-tint text-success' : 'bg-primary-tint text-primary',
          )}
        >
          <Icon aria-hidden className="size-[26px]" />
        </span>
      )}
      <div className="flex flex-col gap-2">
        <h1 className="text-h1">{title}</h1>
        <p className="wrap-break-word text-caption">{children}</p>
      </div>
    </div>
  );
}
