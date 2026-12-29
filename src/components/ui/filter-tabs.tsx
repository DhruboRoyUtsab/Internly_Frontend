import Link from 'next/link';
import { cn } from '@/lib/cn';

/** Row of links that filter a list through one URL parameter. "" means no filter. */
export function FilterTabs({
  label,
  pathname,
  param,
  value,
  options,
}: {
  label: string;
  pathname: string;
  param: string;
  value: string;
  options: { value: string; label: string }[];
}) {
  return (
    <nav
      aria-label={label}
      className="-mx-4 flex [scrollbar-width:none] gap-1 overflow-x-auto px-4 py-1 sm:gap-2"
    >
      {options.map((option) => (
        <Link
          key={option.value}
          href={{ pathname, query: option.value ? { [param]: option.value } : {} }}
          scroll={false}
          aria-current={option.value === value ? 'page' : undefined}
          className={cn(
            'rounded-full px-3 py-2 text-body-s font-medium whitespace-nowrap sm:px-4',
            option.value === value
              ? 'bg-primary-tint text-primary-dark'
              : 'text-ink-2 hover:bg-line',
          )}
        >
          {option.label}
        </Link>
      ))}
    </nav>
  );
}
