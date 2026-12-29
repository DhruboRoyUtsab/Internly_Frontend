'use client';

import { useState, type ReactNode } from 'react';
import { FormAlert } from '@/components/auth/form-parts';
import { Button } from '@/components/ui/button';
import { Modal } from '@/components/ui/modal';
import { RadioCards } from '@/components/ui/radio-cards';
import { api } from '@/lib/api/client';
import { useAdminAction, type Notice } from './admin-page';

/** "Hide" (soft delete) or "Delete permanently", for users, profiles and requests. */
export function DeleteDialog({
  noun,
  person,
  hide,
  erase,
  resource,
  id,
  onClose,
}: {
  noun: 'user' | 'request' | 'profile';
  person: ReactNode;
  hide: { title: string; text: string; notice: Notice };
  erase: { text: string; notice: Notice };
  /** API path, with a `/soft/:id` route beside `/:id`. */
  resource: `/${string}`;
  id: string;
  onClose: () => void;
}) {
  // The choice that can be undone comes first.
  const [choice, setChoice] = useState<'hide' | 'erase'>('hide');
  const { run, pending, error } = useAdminAction(onClose);

  // The API also answers 200 when it is already gone, which is what was asked for.
  const submit = () =>
    run(
      () => api(`${resource}${choice === 'hide' ? '/soft' : ''}/${id}`, { method: 'DELETE' }),
      choice === 'hide' ? hide.notice : erase.notice,
    );

  return (
    <Modal
      open
      onClose={onClose}
      title={`Delete this ${noun}?`}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={pending}>
            Cancel
          </Button>
          <Button variant="danger" onClick={submit} loading={pending}>
            {choice === 'hide' ? `Hide ${noun}` : `Delete ${noun}`}
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-5">
        {person}
        <RadioCards
          legend="How to delete"
          hideLegend
          disabled={pending}
          value={choice}
          onChange={setChoice}
          options={[
            { value: 'hide', title: hide.title, text: hide.text },
            { value: 'erase', title: 'Delete permanently', text: erase.text },
          ]}
        />
        <FormAlert message={error} />
      </div>
    </Modal>
  );
}
