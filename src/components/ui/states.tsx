import type { ReactNode } from 'react';
import { CircleAlert, Search, type LucideIcon } from 'lucide-react';
import { cn } from '@/lib/cn';

/** Grey placeholder shown while content loads. Size it with className. */
export function Skeleton({ className }: { className?: string }) {
  return <div aria-hidden className={cn('animate-pulse rounded-sm bg-line', className)} />;
}

/** Loading state for a card of text or a form. */
export function CardSkeleton({ banner = false }: { banner?: boolean }) {
  return (
    <div
      role="status"
      className="overflow-hidden rounded-lg border border-line bg-surface shadow-card"
    >
      <span className="sr-only">Loading</span>
      {banner && <Skeleton className="h-24 rounded-none" />}
      <div className="flex flex-col gap-5 p-4 sm:p-6">
        <Skeleton className="h-5 w-44 max-w-full" />
        <Skeleton className="h-3.5 w-1/2" />
        <Skeleton className="h-3.5 w-2/5" />
      </div>
    </div>
  );
}

/** Loading state for a table or list. */
export function ListSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div role="status" className="rounded-lg border border-line bg-surface">
      <span className="sr-only">Loading</span>
      {Array.from({ length: rows }, (_, index) => (
        <div
          key={index}
          className="flex items-center gap-4 border-b border-line p-4 last:border-0 sm:px-6"
        >
          <Skeleton className="size-9 rounded-full" />
          <div className="flex flex-1 flex-col gap-2">
            <Skeleton className="h-4 w-2/5" />
            <Skeleton className="h-3 w-3/5" />
          </div>
          <Skeleton className="hidden h-6 w-20 rounded-full sm:block" />
        </div>
      ))}
    </div>
  );
}

function StateBox({
  icon: Icon,
  tile,
  title,
  children,
  action,
  role,
}: {
  icon: LucideIcon;
  tile: string;
  title: string;
  children?: ReactNode;
  action?: ReactNode;
  role?: 'alert';
}) {
  return (
    <div
      role={role}
      className="flex flex-col items-center gap-4 rounded-lg border border-line bg-surface px-6 py-12 text-center"
    >
      <span className={cn('grid size-14 place-items-center rounded-lg', tile)}>
        <Icon aria-hidden className="size-6" />
      </span>
      <div className="flex max-w-sm flex-col gap-1">
        <h2 className="text-h3">{title}</h2>
        {children && <div className="text-body-s text-caption">{children}</div>}
      </div>
      {action}
    </div>
  );
}

export function EmptyState({
  icon = Search,
  title,
  children,
  action,
}: {
  icon?: LucideIcon;
  title: string;
  children?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <StateBox icon={icon} tile="bg-primary-tint text-primary" title={title} action={action}>
      {children}
    </StateBox>
  );
}

export function ErrorState({
  title = 'Something went wrong',
  children = 'We could not load this page. Please try again.',
  action,
}: {
  title?: string;
  children?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <StateBox
      role="alert"
      icon={CircleAlert}
      tile="bg-danger-tint text-danger"
      title={title}
      action={action}
    >
      {children}
    </StateBox>
  );
}
