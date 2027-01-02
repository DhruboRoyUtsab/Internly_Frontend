'use client';

import { Check } from 'lucide-react';
import { useAction } from '@/components/action-page';
import { Button } from '@/components/ui/button';
import { notificationsChanged } from '@/hooks/use-unread-count';
import { api } from '@/lib/api/client';

export function MarkAllRead() {
  const { run, pending } = useAction();
  return (
    <Button
      variant="secondary"
      loading={pending}
      className="w-full sm:w-auto"
      onClick={() =>
        run(() => api('/notifications/read-all', { method: 'PATCH' }).then(notificationsChanged))
      }
    >
      Mark all as read
      <Check aria-hidden />
    </Button>
  );
}
