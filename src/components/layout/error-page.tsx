import type { ReactNode } from 'react';
import Link from 'next/link';
import { Lock, Search, type LucideIcon } from 'lucide-react';
import { buttonStyles } from '@/components/ui/button';
import { cn } from '@/lib/cn';
import { Logo } from './logo';
import { SwitchAccountButton } from './sign-out-button';

const tones = {
  primary: 'bg-primary-tint text-primary',
  info: 'bg-info-tint text-info',
  warning: 'bg-warning-tint text-warning',
  danger: 'bg-danger-tint text-danger',
};

/** Says why a page cannot be shown, and what to do next. */
export function ErrorMessage({
  code,
  icon: Icon,
  tone,
  title,
  children,
  action,
}: {
  code: number;
  icon: LucideIcon;
  tone: keyof typeof tones;
  title: string;
  children: ReactNode;
  action: ReactNode;
}) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-5 pt-10 pb-18 text-center">
      <span className={cn('grid size-18 place-items-center rounded-lg', tones[tone])}>
        <Icon aria-hidden className="size-8" />
      </span>
      <p className="text-body-s font-semibold text-caption">Error {code}</p>
      <h1 className="text-h1 sm:text-display">{title}</h1>
      <p className="max-w-[520px] text-body-l text-caption">{children}</p>
      <div className="flex flex-wrap justify-center gap-3">{action}</div>
    </div>
  );
}

/** A plain page with only the logo, for messages outside the site and admin layouts. */
export function ErrorPage({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="flex h-[72px] shrink-0 items-center border-b border-line bg-surface px-4 sm:px-10">
        <Logo />
      </header>
      <main className="flex flex-1 flex-col px-4">{children}</main>
    </div>
  );
}

const home = (
  <Link href="/" className={buttonStyles()}>
    Go to home
  </Link>
);

/** Shown by requireRole() when the user has a different role. */
export function NoAccess() {
  return (
    <ErrorMessage
      code={403}
      icon={Lock}
      tone="warning"
      title="You do not have access"
      action={
        <>
          {home}
          <SwitchAccountButton />
        </>
      }
    >
      This page is for another type of account. Sign in with a different one to open it.
    </ErrorMessage>
  );
}

export function PageNotFound() {
  return (
    <ErrorMessage
      code={404}
      icon={Search}
      tone="primary"
      title="We cannot find that page"
      action={
        <>
          {home}
          <Link href="/internships" className={buttonStyles({ variant: 'secondary' })}>
            Browse internships
          </Link>
        </>
      }
    >
      The link may be old, or the item was removed.
    </ErrorMessage>
  );
}
