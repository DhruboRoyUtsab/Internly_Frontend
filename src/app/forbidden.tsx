import Link from 'next/link';
import { Lock } from 'lucide-react';
import { buttonStyles } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/states';

/** Shown by requireRole() when the user has a different role. */
export default function Forbidden() {
  return (
    <main className="mx-auto max-w-xl px-4 py-16">
      <EmptyState
        icon={Lock}
        title="You cannot open this page"
        action={
          <Link href="/" className={buttonStyles({ variant: 'secondary', size: 'm' })}>
            Go to home
          </Link>
        }
      >
        Your account does not have access to it.
      </EmptyState>
    </main>
  );
}
