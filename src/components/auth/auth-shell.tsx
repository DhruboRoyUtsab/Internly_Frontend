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

/** Under the form, on every page for people who may already have an account. */
export function SignInRow({ text }: { text: string }) {
  return (
    <LinkRow text={text}>
      <Link href="/login" className={textLink}>
        Sign in
      </Link>
    </LinkRow>
  );
}

/** Frame shared by every auth screen: one card on a blue page, with a panel inside it. */
export function AuthShell({ panel, children }: { panel: PanelName; children: ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col bg-primary">
      <header className="flex h-[72px] shrink-0 items-center px-4 lg:px-10">
        <Logo onPrimary />
      </header>
      <div className="flex flex-1 flex-col items-center px-4 pb-10 sm:justify-center">
        <div className="flex w-full max-w-[480px] overflow-hidden rounded-lg bg-surface shadow-edge sm:shadow-edge-lg lg:max-w-[880px]">
          <main className="flex min-w-0 flex-1 flex-col justify-center gap-6 px-5 py-6 sm:p-10">
            {children}
          </main>
          <AuthPanel name={panel} />
        </div>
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
