import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

/** Main content with a narrow card beside it, or below it on small screens. */
export function Columns({
  side,
  wide = false,
  children,
}: {
  side: ReactNode;
  /** More room for the side card, e.g. when it holds a form. */
  wide?: boolean;
  children: ReactNode;
}) {
  return (
    <div
      className={cn(
        'grid items-start gap-5 lg:gap-6',
        wide ? 'lg:grid-cols-[minmax(0,1fr)_380px]' : 'lg:grid-cols-[minmax(0,1fr)_320px]',
      )}
    >
      <div className="flex min-w-0 flex-col gap-5">{children}</div>
      {side}
    </div>
  );
}
