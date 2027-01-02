'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Trash2 } from 'lucide-react';
import { useAdminAction } from '@/components/admin/admin-page';
import { FormAlert } from '@/components/auth/form-parts';
import { Button, buttonStyles } from '@/components/ui/button';
import { Modal } from '@/components/ui/modal';
import { api } from '@/lib/api/client';
import { cn } from '@/lib/cn';

interface Props {
  id: string;
  title: string;
  subtitle: string;
  applicants: number;
  /** Admins remove postings, but editing and the applicant pages belong to recruiters. */
  canEdit?: boolean;
  card?: boolean;
}

export function RowActions({
  id,
  title,
  subtitle,
  applicants,
  canEdit = false,
  card = false,
}: Props) {
  const [open, setOpen] = useState(false);
  return (
    // `relative` keeps the screen-reader text inside the table's scroll area.
    <div className="relative flex items-center justify-end gap-2">
      {canEdit ? (
        <>
          <Link
            href={`/recruiter/internships/${id}/applicants`}
            className={buttonStyles({
              variant: 'secondary',
              size: 'm',
              className: cn(card && 'flex-1'),
            })}
          >
            Applicants
            <span className="sr-only">of {title}</span>
          </Link>
          <Link
            href={`/recruiter/internships/${id}/edit`}
            className={buttonStyles({ variant: 'ghost', size: 'm' })}
          >
            Edit
            <span className="sr-only">{title}</span>
          </Link>
        </>
      ) : (
        <span className={cn('text-note whitespace-nowrap text-ink-2', card && 'mr-auto')}>
          {applicants} applicant{applicants === 1 ? '' : 's'}
        </span>
      )}
      <Button
        variant="secondary"
        size="icon"
        aria-label={`Delete ${title}`}
        className="text-danger"
        onClick={() => setOpen(true)}
      >
        <Trash2 aria-hidden />
      </Button>
      {open && (
        <DeleteInternship
          {...{ id, title, subtitle, applicants, canEdit }}
          onClose={() => setOpen(false)}
        />
      )}
    </div>
  );
}

function DeleteInternship({
  id,
  title,
  subtitle,
  canEdit,
  onClose,
}: Props & { onClose: () => void }) {
  const { run, pending, error } = useAdminAction(onClose);
  const remove = () =>
    run(() => api(`/internships/${id}`, { method: 'DELETE' }), {
      title: 'Internship deleted',
      text: `${title} is no longer listed.`,
    });

  return (
    <Modal
      open
      onClose={onClose}
      title="Delete this internship?"
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={pending}>
            Cancel
          </Button>
          <Button variant="danger" onClick={remove} loading={pending}>
            Delete internship
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-4 text-left">
        <div>
          <p className="font-semibold text-ink">{title}</p>
          <p className="text-body-s text-caption">{subtitle}</p>
        </div>
        <p className="text-body-s whitespace-normal text-ink-2">
          It is removed for good and cannot be brought back.
          {canEdit && ' To stop new applications but keep it, close it from Edit instead.'}
        </p>
        <FormAlert message={error} />
      </div>
    </Modal>
  );
}
