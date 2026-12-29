'use client';

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { api } from '@/lib/api/client';

const CHANGED = 'internly:notifications';

/** Call after reading or deleting notifications, so the bell counts again. */
export const notificationsChanged = () => window.dispatchEvent(new Event(CHANGED));

/** Unread notifications of the signed-in user. Counted again on every page and on return. */
export function useUnreadCount(): number {
  const pathname = usePathname();
  const [count, setCount] = useState(0);

  useEffect(() => {
    let controller: AbortController | undefined;
    const load = () => {
      controller?.abort();
      const { signal } = (controller = new AbortController());
      api<{ unreadCount: number }>('/notifications/unread-count', { signal }).then(
        ({ unreadCount }) => !signal.aborted && setCount(unreadCount),
        // The bell still works without a number.
        () => {},
      );
    };
    load();
    window.addEventListener(CHANGED, load);
    window.addEventListener('focus', load);
    return () => {
      controller?.abort();
      window.removeEventListener(CHANGED, load);
      window.removeEventListener('focus', load);
    };
  }, [pathname]);

  return count;
}
