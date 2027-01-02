'use client';

import { useId, useState, type ComponentProps, type ReactNode } from 'react';
import { ChevronDown, Eye, EyeOff, type LucideIcon } from 'lucide-react';
import { cn } from '@/lib/cn';

export interface FieldProps {
  label: string;
  /** Hides the label visually, e.g. for a search box. Screen readers still get it. */
  hideLabel?: boolean;
  /** Message from the form. Turns the field red. */
  error?: string;
  hint?: string;
}

const box =
  'w-full rounded-sm border border-line-strong bg-surface text-ink placeholder:text-caption ' +
  'focus:border-primary focus:outline-1 focus:outline-offset-0 focus:outline-primary ' +
  'aria-invalid:border-danger aria-invalid:outline-1 aria-invalid:outline-offset-0 aria-invalid:outline-danger ' +
  'disabled:border-line disabled:bg-page disabled:text-caption';

/** Label, control and note. For building new kinds of field; see tag-input.tsx. */
export function FieldWrapper({
  id,
  label,
  hideLabel,
  error,
  hint,
  children,
}: FieldProps & { id: string; children: ReactNode }) {
  return (
    <div className="flex min-w-0 flex-col gap-2">
      <label
        htmlFor={id}
        className={cn('text-body-s font-medium text-ink-2', hideLabel && 'sr-only')}
      >
        {label}
      </label>
      {children}
      {(error || hint) && (
        <p
          id={`${id}-note`}
          role={error ? 'alert' : undefined}
          className={cn('text-note', error ? 'text-danger' : 'text-caption')}
        >
          {error || hint}
        </p>
      )}
    </div>
  );
}

/** Attributes that tie the control to its label and note. */
export function describeField(id: string, { error, hint }: Pick<FieldProps, 'error' | 'hint'>) {
  return {
    id,
    'aria-invalid': error ? true : undefined,
    'aria-describedby': error || hint ? `${id}-note` : undefined,
  };
}

/** Text input. Works with React Hook Form: `<Input label="Email" {...register('email')} />` */
export function Input({
  label,
  hideLabel,
  error,
  hint,
  icon: Icon,
  invalid = false,
  type = 'text',
  className,
  ...props
}: ComponentProps<'input'> &
  FieldProps & {
    icon?: LucideIcon;
    /** Turns the field red without a message of its own, e.g. when an alert explains it. */
    invalid?: boolean;
  }) {
  const id = useId();
  const [revealed, setRevealed] = useState(false);
  const isPassword = type === 'password';

  return (
    <FieldWrapper {...{ id, label, hideLabel, error, hint }}>
      <div className="relative">
        {Icon && (
          <Icon
            aria-hidden
            className="pointer-events-none absolute top-[15px] left-4 size-[18px] text-caption"
          />
        )}
        <input
          type={isPassword && revealed ? 'text' : type}
          className={cn(
            box,
            'h-12 px-4 read-only:border-line read-only:bg-page read-only:text-caption',
            Icon && 'pl-[46px]',
            isPassword && 'pr-12',
            className,
          )}
          {...props}
          {...describeField(id, { error, hint })}
          aria-invalid={error || invalid ? true : undefined}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setRevealed((value) => !value)}
            aria-label={revealed ? 'Hide password' : 'Show password'}
            className="absolute top-1 right-1 grid size-10 place-items-center rounded-sm text-caption"
          >
            {revealed ? <EyeOff className="size-[18px]" /> : <Eye className="size-[18px]" />}
          </button>
        )}
      </div>
    </FieldWrapper>
  );
}

export function Textarea({
  label,
  hideLabel,
  error,
  hint,
  className,
  ...props
}: ComponentProps<'textarea'> & FieldProps) {
  const id = useId();
  return (
    <FieldWrapper {...{ id, label, hideLabel, error, hint }}>
      <textarea
        rows={4}
        className={cn(box, 'px-4 py-3', className)}
        {...props}
        {...describeField(id, { error, hint })}
      />
    </FieldWrapper>
  );
}

export function Select({
  label,
  hideLabel,
  error,
  hint,
  icon: Icon,
  className,
  children,
  ...props
}: ComponentProps<'select'> & FieldProps & { icon?: LucideIcon }) {
  const id = useId();
  return (
    <FieldWrapper {...{ id, label, hideLabel, error, hint }}>
      <div className="relative">
        {Icon && (
          <Icon
            aria-hidden
            className="pointer-events-none absolute top-[15px] left-4 size-[18px] text-caption"
          />
        )}
        <select
          className={cn(box, 'h-12 appearance-none pr-10 pl-4', Icon && 'pl-[46px]', className)}
          {...props}
          {...describeField(id, { error, hint })}
        >
          {children}
        </select>
        <ChevronDown
          aria-hidden
          className="pointer-events-none absolute top-1/2 right-4 size-4 -translate-y-1/2 text-caption"
        />
      </div>
    </FieldWrapper>
  );
}
