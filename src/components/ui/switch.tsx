import type { ComponentProps } from 'react';
import { cn } from '@/lib/cn';

/** On/off control. Give it a name with a <label> around it or `aria-label`. */
export function Switch({ className, ...props }: Omit<ComponentProps<'input'>, 'type' | 'role'>) {
  return (
    <input
      type="checkbox"
      role="switch"
      className={cn(
        'relative h-6 w-11 shrink-0 cursor-pointer appearance-none rounded-full bg-line-strong transition-colors',
        'before:absolute before:top-0.5 before:left-0.5 before:size-5 before:rounded-full before:bg-surface before:transition-transform',
        'checked:bg-primary checked:before:translate-x-5 disabled:cursor-not-allowed disabled:opacity-60',
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary',
        className,
      )}
      {...props}
    />
  );
}

/** A switch with its title and explanation on the left. */
export function SwitchRow({
  title,
  text,
  className,
  ...props
}: ComponentProps<typeof Switch> & { title: string; text: string }) {
  return (
    <label className={cn('flex items-center justify-between gap-4 text-body-s', className)}>
      <span className="flex min-w-0 flex-col gap-1">
        <span className="font-semibold text-ink">{title}</span>
        <span className="wrap-anywhere text-caption">{text}</span>
      </span>
      <Switch {...props} />
    </label>
  );
}
