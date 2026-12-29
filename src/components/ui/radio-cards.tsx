import { useId } from 'react';
import { cn } from '@/lib/cn';

/** One choice from two or three, each with an explanation. */
export function RadioCards<T extends string>({
  legend,
  hideLegend = false,
  options,
  value,
  onChange,
  disabled,
}: {
  legend: string;
  hideLegend?: boolean;
  options: { value: T; title: string; text: string }[];
  value: T;
  onChange: (value: T) => void;
  disabled?: boolean;
}) {
  const name = useId();
  return (
    <fieldset disabled={disabled} className="flex min-w-0 flex-col gap-3">
      <legend className={cn('text-body-s font-medium text-ink-2', hideLegend ? 'sr-only' : 'mb-3')}>
        {legend}
      </legend>
      {options.map((option) => (
        <label
          key={option.value}
          className={cn(
            'flex cursor-pointer gap-3 rounded-md border border-line bg-surface p-4 text-body-s',
            'has-checked:border-primary has-checked:bg-primary-tint',
            'has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-primary',
          )}
        >
          <input
            type="radio"
            name={name}
            value={option.value}
            checked={value === option.value}
            onChange={() => onChange(option.value)}
            className="mt-px size-5 shrink-0 appearance-none rounded-full border border-line-strong bg-surface outline-none checked:border-primary checked:bg-primary checked:shadow-[inset_0_0_0_4px_var(--color-surface)]"
          />
          <span className="flex flex-col gap-1">
            <span className="font-semibold text-ink">{option.title}</span>
            <span className="text-ink-2">{option.text}</span>
          </span>
        </label>
      ))}
    </fieldset>
  );
}
