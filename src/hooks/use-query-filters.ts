'use client';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useCallback, useTransition } from 'react';

/**
 * Keeps table filters in the URL, so the server renders the filtered page and links can
 * be shared. Changing a filter returns to page 1. Wrap the caller in <Suspense>.
 */
export function useQueryFilters() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  const setFilters = useCallback(
    (changes: Record<string, string | null>) => {
      const next = new URLSearchParams(searchParams);
      next.delete('page');
      for (const [key, value] of Object.entries(changes)) {
        if (value) next.set(key, value);
        else next.delete(key);
      }
      if (next.toString() === searchParams.toString()) return;
      startTransition(() => router.replace(`${pathname}?${next}`, { scroll: false }));
    },
    [pathname, router, searchParams],
  );

  return { searchParams, setFilters, isPending };
}
