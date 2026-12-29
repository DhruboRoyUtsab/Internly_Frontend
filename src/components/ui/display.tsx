import type { ComponentProps, ReactNode } from 'react';
import { CircleAlert, CircleCheck, Clock, Info, type LucideIcon } from 'lucide-react';
import { cn } from '@/lib/cn';

export function Card({ className, ...props }: ComponentProps<'section'>) {
  return (
    <section
      className={cn('rounded-lg border border-line bg-surface p-4 shadow-card sm:p-6', className)}
      {...props}
    />
  );
}

export function PageHeading({
  title,
  description,
  breadcrumb,
  action,
  compact = false,
}: {
  title: string;
  description?: string;
  breadcrumb?: ReactNode;
  action?: ReactNode;
  /** The smaller heading of the admin pages. */
  compact?: boolean;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4">
      <div className={cn('flex max-w-full flex-col wrap-break-word', compact ? 'gap-1' : 'gap-2')}>
        {breadcrumb}
        <h1 className={cn('text-h1', !compact && 'lg:text-display')}>{title}</h1>
        {description && (
          <p className={cn('text-caption', compact ? 'text-body' : 'text-body-l')}>{description}</p>
        )}
      </div>
      {action}
    </div>
  );
}

/** One label and value. Place inside a <dl>. */
export function Detail({
  label,
  className,
  children,
}: {
  label: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={cn('flex min-w-0 flex-col gap-1', className)}>
      <dt className="text-note text-caption">{label}</dt>
      <dd className="wrap-break-word text-ink">
        {children || <span className="text-caption">Not added</span>}
      </dd>
    </div>
  );
}

/** Icon on a tinted square, at the start of a row. */
export function IconTile({ icon: Icon }: { icon: LucideIcon }) {
  return (
    <span className="grid size-11 shrink-0 place-items-center rounded-md bg-primary-tint text-primary">
      <Icon aria-hidden className="size-5" />
    </span>
  );
}

export const chipStyles =
  'inline-flex max-w-full items-center gap-2 rounded-full border border-line bg-page px-3 py-2 text-body-s text-ink-2';

const badgeTones = {
  success: 'bg-success-tint text-success',
  warning: 'bg-warning-tint text-warning',
  danger: 'bg-danger-tint text-danger',
  info: 'bg-info-tint text-info',
  primary: 'bg-primary-tint text-primary-dark',
  neutral: 'border border-line bg-page text-ink-2',
};

export function Badge({
  tone = 'neutral',
  dot = false,
  children,
}: {
  tone?: keyof typeof badgeTones;
  dot?: boolean;
  children: ReactNode;
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-2 rounded-full px-3 py-1 text-note-s font-semibold whitespace-nowrap',
        badgeTones[tone],
      )}
    >
      {dot && <span aria-hidden className="size-1.5 rounded-full bg-current" />}
      {children}
    </span>
  );
}

const avatarSizes = {
  s: 'size-9 text-note-s',
  m: 'size-12 text-body',
  l: 'size-[88px] text-h2 font-heading',
};

export function Avatar({ name, size = 's' }: { name: string; size?: keyof typeof avatarSizes }) {
  const words = name.trim().split(/\s+/);
  const initials = [words[0], words.length > 1 ? words[words.length - 1] : '']
    .map((word) => word.charAt(0).toUpperCase())
    .join('');
  return (
    <span
      aria-hidden
      className={cn(
        'grid shrink-0 place-items-center rounded-full bg-primary-tint font-semibold text-primary-dark',
        avatarSizes[size],
      )}
    >
      {initials}
    </span>
  );
}

const alertTones = {
  success: { box: 'bg-success-tint', icon: 'text-success', Icon: CircleCheck },
  warning: { box: 'bg-warning-tint', icon: 'text-warning', Icon: Clock },
  danger: { box: 'bg-danger-tint', icon: 'text-danger', Icon: CircleAlert },
  info: { box: 'bg-info-tint', icon: 'text-info', Icon: Info },
};

export function Alert({
  tone = 'info',
  title,
  children,
}: {
  tone?: keyof typeof alertTones;
  title: string;
  children?: ReactNode;
}) {
  const { box, icon, Icon } = alertTones[tone];
  return (
    <div
      role={tone === 'danger' ? 'alert' : 'status'}
      className={cn('flex gap-3 rounded-md p-4 text-body-s', box)}
    >
      <Icon aria-hidden className={cn('size-5 shrink-0', icon)} />
      <div className="flex min-w-0 flex-col gap-1">
        <p className="font-semibold text-ink">{title}</p>
        {children && <div className="text-ink-2">{children}</div>}
      </div>
    </div>
  );
}

/** Dashboard summary card. */
export function Stat({
  icon: Icon,
  label,
  value,
}: {
  icon: LucideIcon;
  label: string;
  value: ReactNode;
}) {
  return (
    <div className="flex items-center gap-4 rounded-lg border border-line bg-surface p-5 shadow-card">
      <span className="hidden size-11 shrink-0 place-items-center rounded-md bg-primary-tint text-primary sm:grid">
        <Icon aria-hidden className="size-5" />
      </span>
      <div className="min-w-0">
        <p className="font-heading text-h2 text-ink">{value}</p>
        <p className="text-body-s text-caption">{label}</p>
      </div>
    </div>
  );
}
