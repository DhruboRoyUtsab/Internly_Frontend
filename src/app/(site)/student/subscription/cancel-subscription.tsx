'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { FormAlert } from '@/components/auth/form-parts';
import { Button } from '@/components/ui/button';
import { Modal } from '@/components/ui/modal';
import { api } from '@/lib/api/client';
import { ApiError } from '@/lib/api/envelope';
import { formatDate } from '@/lib/format';

export function CancelSubscription({
  until,
  paused = false,
}: {
  until: string | null;
  /** The last payment failed, so there is no paid time left and it ends at once. */
  paused?: boolean;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [pending, start] = useTransition();
  const [error, setError] = useState<string>();

  const cancel = () =>
    start(async () => {
      setError(undefined);
      try {
        await api('/subscriptions/cancel', { method: 'POST' });
      } catch (reason) {
        setError(
          reason instanceof ApiError
            ? reason.message
            : 'The server cannot be reached. Please try again.',
        );
        return;
      }
      setOpen(false);
      toast.success('Subscription cancelled');
      router.refresh();
    });

  return (
    <div>
      <Button variant="secondary" onClick={() => setOpen(true)}>
        Cancel subscription
      </Button>
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Cancel your subscription?"
        footer={
          <>
            <Button variant="secondary" onClick={() => setOpen(false)} disabled={pending}>
              {paused ? 'Keep subscription' : 'Keep Premium'}
            </Button>
            <Button variant="danger" onClick={cancel} loading={pending}>
              Cancel subscription
            </Button>
          </>
        }
      >
        <div className="flex flex-col gap-5">
          <p className="text-ink-2">
            {paused
              ? 'It ends now, and your card will not be tried again. You can get Premium again at any time.'
              : until
                ? `You keep Premium until ${formatDate(until)} and will not be charged again. After that you are on the free plan.`
                : 'You will not be charged again.'}
          </p>
          <FormAlert message={error} />
        </div>
      </Modal>
    </div>
  );
}
