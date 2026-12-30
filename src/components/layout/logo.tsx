import Link from 'next/link';
import { cn } from '@/lib/cn';

/** `onPrimary` is for blue backgrounds. */
export function Logo({ onPrimary = false }: { onPrimary?: boolean }) {
  return (
    <Link
      href="/"
      className={cn('text-logo', onPrimary ? 'text-surface outline-surface' : 'text-ink')}
    >
      Intern<span className={onPrimary ? 'text-accent' : 'text-brand'}>ly</span>
    </Link>
  );
}
