import type { ComponentProps, ReactNode } from 'react';
import Link from 'next/link';
import { cn } from '@/lib/cn';
import type { PageMeta } from '@/lib/api/envelope';
import { buttonStyles } from './button';

/** Scrolls sideways on small screens instead of breaking the page. */
export function Table({
  className,
  footer,
  ...props
}: ComponentProps<'table'> & {
  /** Usually <Pagination>. Stays in place while the table scrolls. */
  footer?: ReactNode;
}) {
  return (
    <div className="overflow-hidden rounded-lg border border-line bg-surface shadow-card">
      {/* `relative` keeps hidden screen reader text inside, or it widens the whole page. */}
      <div className="relative overflow-x-auto">
        <table className={cn('w-full text-left text-body-s', className)} {...props} />
      </div>
      {footer && <div className="border-t border-line px-6 empty:hidden">{footer}</div>}
    </div>
  );
}

/** Stays at the right edge while the table scrolls; the columns fade out below it. */
const pinnedStyles =
  'sticky right-0 before:pointer-events-none before:absolute before:inset-y-0 before:-left-4 before:w-4 before:bg-linear-to-r before:from-transparent';

/** `pinned` is for the actions column, on both its <Th> and <Td>. */
interface Pinned {
  pinned?: boolean;
}

export function Th({ className, pinned, ...props }: ComponentProps<'th'> & Pinned) {
  return (
    <th
      scope="col"
      className={cn(
        'h-12 border-b border-line bg-page px-4 text-note-s font-semibold whitespace-nowrap text-caption first:pl-6 last:pr-6',
        pinned && [pinnedStyles, 'before:to-page'],
        className,
      )}
      {...props}
    />
  );
}

export function Td({ className, pinned, ...props }: ComponentProps<'td'> & Pinned) {
  return (
    <td
      className={cn(
        'h-[76px] border-b border-line px-4 py-3 text-ink-2 first:pl-6 last:pr-6 [tr:last-child>&]:border-0',
        pinned && [pinnedStyles, 'bg-surface before:to-surface'],
        className,
      )}
      {...props}
    />
  );
}

/** Page numbers around the current one, with `null` where numbers are skipped. */
export function pageNumbers(page: number, totalPages: number): (number | null)[] {
  const shown = [1, page - 1, page, page + 1, totalPages].filter(
    (n, index, all) => n >= 1 && n <= totalPages && all.indexOf(n) === index,
  );
  return shown.flatMap((n, index) => (index > 0 && n - shown[index - 1] > 1 ? [null, n] : [n]));
}

/** Server-side pagination through links; other filters in the URL are kept. */
export function Pagination({
  meta: { page, limit, total, totalPages },
  pathname,
  query = {},
  noun = 'results',
}: {
  meta: PageMeta;
  pathname: string;
  query?: Record<string, string | string[] | undefined>;
  noun?: string;
}) {
  if (total === 0) return null;
  const href = (n: number) => ({ pathname, query: { ...query, page: n } });
  const step = buttonStyles({ variant: 'secondary', size: 'm' });

  return (
    <nav aria-label="Pagination" className="flex flex-wrap items-center justify-between gap-4 py-4">
      <p className="text-body-s text-caption">
        Showing {(page - 1) * limit + 1} to {Math.min(page * limit, total)} of {total} {noun}
      </p>
      {totalPages > 1 && (
        <div className="flex items-center gap-2">
          {page > 1 ? (
            <Link href={href(page - 1)} className={step}>
              Previous
            </Link>
          ) : (
            <span className={cn(step, 'pointer-events-none opacity-50')}>Previous</span>
          )}
          {pageNumbers(page, totalPages).map((n, index) =>
            n === null ? (
              <span key={`gap-${index}`} className="hidden text-caption sm:inline">
                …
              </span>
            ) : (
              <Link
                key={n}
                href={href(n)}
                aria-current={n === page ? 'page' : undefined}
                className={cn(
                  'hidden size-9 place-items-center rounded-sm text-body-s font-semibold sm:grid',
                  n === page
                    ? 'bg-primary text-surface'
                    : 'border border-line bg-surface text-ink-2',
                )}
              >
                {n}
              </Link>
            ),
          )}
          {page < totalPages ? (
            <Link href={href(page + 1)} className={step}>
              Next
            </Link>
          ) : (
            <span className={cn(step, 'pointer-events-none opacity-50')}>Next</span>
          )}
        </div>
      )}
    </nav>
  );
}
