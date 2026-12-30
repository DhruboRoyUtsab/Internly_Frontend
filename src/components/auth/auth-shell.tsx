import type { ReactNode } from 'react';
import Link from 'next/link';
import type { LucideIcon } from 'lucide-react';
import { Logo } from '@/components/layout/logo';
import { cn } from '@/lib/cn';
import { AuthPanel, type PanelName } from './auth-panel';

export const textLink = 'rounded-sm font-semibold text-primary hover:underline';

/** Grey question followed by a link, e.g. "New here? Create a free account". */
export function LinkRow({ text, children }: { text: string; children: ReactNode }) {
  return (
    <p className="text-center text-body-s text-caption">
      {text} {children}
    </p>
  );
}

/** Two-column frame shared by every auth screen. */
export function AuthShell({
  panel,
  top,
  children,
}: {
  panel: PanelName;
  /** Link in the top right corner. */
  top?: { text: string; label: string; href: string };
  children: ReactNode;
}) {
  return (
    <div className="flex min-h-dvh bg-surface">
      <div className="flex min-w-0 flex-1 flex-col items-center">
        <header className="flex h-[72px] w-full shrink-0 items-center justify-between gap-4 px-4 lg:px-10">
          <Logo />
          {top && (
            <LinkRow text={top.text}>
              <Link href={top.href} className={textLink}>
                {top.label}
              </Link>
            </LinkRow>
          )}
        </header>
        {/* On desktop the bottom padding equals the header, so the form lines up with the panel. */}
        <main className="flex w-full max-w-[432px] flex-1 flex-col gap-6 px-4 pt-6 pb-10 lg:justify-center lg:pt-0 lg:pb-[72px]">
          {children}
        </main>
      </div>
      <AuthPanel name={panel} />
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
