'use client';

import { useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { ErrorState, ListSkeleton, Skeleton } from '@/components/ui/states';

/** Shared body for every error.tsx. */
export function RouteError({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <ErrorState
      action={
        <Button variant="secondary" size="m" onClick={() => retry()}>
          Try again
        </Button>
      }
    />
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
