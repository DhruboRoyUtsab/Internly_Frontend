import type { ComponentProps } from 'react';
import { cn } from '@/lib/cn';

/**
 * A section whose background reaches both edges of the window while its content stays in
 * the page column. Give the background as `before:bg-…`. The site layout clips the overflow.
 */
export function Band({ className, ...props }: ComponentProps<'section'>) {
  return (
    <section
      className={cn(
        'relative isolate before:absolute before:inset-y-0 before:left-1/2 before:-z-10 before:w-screen before:-translate-x-1/2',
        className,
      )}
      {...props}
    />
  );
}
