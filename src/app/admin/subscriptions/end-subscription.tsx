'use client';

import { useState } from 'react';
import { useAdminAction } from '@/components/admin/admin-page';
import { FormAlert } from '@/components/auth/form-parts';
import { Button } from '@/components/ui/button';
import { Modal } from '@/components/ui/modal';
import { Person } from '@/components/ui/person';
import { api } from '@/lib/api/client';
import { cn } from '@/lib/cn';

interface Props {
  id: string;
  name: string;
  email?: string;
}

export function EndSubscription({ card = false, ...props }: Props & { card?: boolean }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button
        variant="secondary"
        size="m"
        className={cn(card && 'w-full')}
        onClick={() => setOpen(true)}
      >
        End now
        <span className="sr-only">{props.name}</span>
      </Button>
      {open && <EndDialog {...props} onClose={() => setOpen(false)} />}
    </>
  );
}

function EndDialog({ id, name, email, onClose }: Props & { onClose: () => void }) {
  const { run, pending, error } = useAdminAction(onClose);
  return (
    <Modal
      open
      onClose={onClose}
      title="End this subscription now?"
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={pending}>
            Cancel
          </Button>
          <Button
            variant="danger"
            loading={pending}
            onClick={() =>
              run(() => api(`/admin/subscriptions/${id}/cancel`, { method: 'POST' }), {
                title: 'Subscription ended',
                text: `${name} no longer has Premium.`,
              })
            }
          >
            End subscription
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-5 text-left">
        <Person name={name} email={email} size="m" />
        <p className="text-ink-2">
          Premium stops right away and no more payments are taken. Money already paid is not
          returned. To return it, refund the payment instead.
        </p>
        <FormAlert message={error} />
      </div>
    </Modal>
  );
}
