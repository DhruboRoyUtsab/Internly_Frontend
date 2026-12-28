import Link from 'next/link';
import { buttonStyles } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/states';

export default function NotFound() {
  return (
    <main className="mx-auto max-w-xl px-4 py-16">
      <EmptyState
        title="Page not found"
        action={
          <Link href="/" className={buttonStyles({ variant: 'secondary', size: 'm' })}>
            Go to home
          </Link>
        }
      >
        This page does not exist or was removed.
      </EmptyState>
    </main>
  );
}
