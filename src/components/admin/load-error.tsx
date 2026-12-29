'use client';

import { useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { ErrorState } from '@/components/ui/states';

/** Takes the place of one part of a page that failed; the rest stays usable. */
export function LoadError({ what }: { what: string }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  return (
    <ErrorState
      title={`Could not load ${what}`}
      action={
        <Button
          variant="secondary"
          size="m"
          loading={pending}
          onClick={() => start(() => router.refresh())}
        >
          Try again
        </Button>
      }
    >
      Check your connection and try again.
    </ErrorState>
  );
}
