'use client';

import { useEffect, useTransition } from 'react';
import Link from 'next/link';
import { CircleAlert, RefreshCw } from 'lucide-react';
import { ErrorMessage } from '@/components/layout/error-page';
import { Button, buttonStyles } from '@/components/ui/button';
import { ListSkeleton, Skeleton } from '@/components/ui/states';

/** Shared body for every error.tsx. */
export function RouteError({ error, retry }: { error: unknown; retry: () => void }) {
  const [pending, startTransition] = useTransition();

  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div role="alert" className="flex flex-1 flex-col">
      <ErrorMessage
        code={500}
        icon={CircleAlert}
        tone="danger"
        title="Something went wrong on our side"
        action={
          <>
            <Button loading={pending} onClick={() => startTransition(() => retry())}>
              Try again
              {!pending && <RefreshCw aria-hidden />}
            </Button>
            <Link href="/" className={buttonStyles({ variant: 'secondary' })}>
              Go to home
            </Link>
          </>
        }
      >
        The last action did not finish. Wait a minute, then try again.
      </ErrorMessage>
    </div>
  );
}

/** Shared body for every loading.tsx. */
export function RouteLoading() {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3">
        <Skeleton className="h-10 w-60" />
        <Skeleton className="h-5 w-80 max-w-full" />
      </div>
      <ListSkeleton />
    </div>
  );
}
