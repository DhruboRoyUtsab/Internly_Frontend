import type { ComponentProps } from 'react';
import { LoaderCircle } from 'lucide-react';
import { cn } from '@/lib/cn';

const variants = {
  primary: 'bg-primary text-surface hover:bg-primary-dark',
  secondary: 'border border-line-strong bg-surface text-ink hover:bg-page',
  ghost: 'text-primary hover:bg-primary-tint',
  danger: 'bg-danger text-surface hover:opacity-90',
  /** The yellow search button, mostly on blue or white. */
  accent: 'bg-accent text-ink hover:brightness-95',
};

const sizes = {
  l: 'h-12 px-5 text-body',
  m: 'h-10 px-4 text-body-s',
  icon: 'size-10',
};

interface Style {
  variant?: keyof typeof variants;
  size?: keyof typeof sizes;
  className?: string;
}

/** Use on a <Link> that should look like a button. */
export function buttonStyles({ variant = 'primary', size = 'l', className }: Style = {}) {
  return cn(
    'inline-flex shrink-0 items-center justify-center gap-2 rounded-sm font-semibold whitespace-nowrap transition-colors',
    'disabled:cursor-not-allowed disabled:opacity-60 [&_svg]:size-[18px]',
    variants[variant],
    sizes[size],
    className,
  );
}

type ButtonProps = ComponentProps<'button'> & Style & { loading?: boolean };

/** `loading` shows a spinner and blocks repeat submits. */
export function Button({
  variant,
  size,
  className,
  loading = false,
  disabled,
  type = 'button',
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={buttonStyles({ variant, size, className })}
      {...props}
    >
      {loading && <LoaderCircle className="animate-spin" aria-hidden />}
      {children}
    </button>
  );
}
