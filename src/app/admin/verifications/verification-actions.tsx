'use client';

import { useId, useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { Circle, Trash2 } from 'lucide-react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { useAdminAction } from '@/components/admin/admin-page';
import { DeleteDialog } from '@/components/admin/delete-dialog';
import { FormAlert } from '@/components/auth/form-parts';
import { DocumentRow } from '@/components/student/document-row';
import { Button } from '@/components/ui/button';
import { Alert, Badge, Detail } from '@/components/ui/display';
import { Textarea } from '@/components/ui/field';
import { Modal } from '@/components/ui/modal';
import { Person } from '@/components/ui/person';
import { RadioCards } from '@/components/ui/radio-cards';
import { useApi } from '@/hooks/use-api';
import { api } from '@/lib/api/client';
import { cn } from '@/lib/cn';
import { formatDateTime } from '@/lib/format';
import type { Verification, VerificationWithUser } from '@/lib/student/types';
import { statusBadges } from '@/lib/student/verification';
import { reviewSchema, type ReviewValues } from '@/lib/validation/review';

interface Props {
  request: VerificationWithUser;
  institution?: string | null;
  degreeProgram?: string | null;
}

export function VerificationActions({ card, ...props }: Props & { card: boolean }) {
  const { request } = props;
  const [open, setOpen] = useState<'review' | 'delete'>();
  const close = () => setOpen(undefined);
  const name = request.user?.fullName ?? 'Hidden account';
  const { tone, label } = statusBadges[request.status];

  return (
    <div className="flex items-center justify-end gap-2">
      <Button
        variant="secondary"
        size="m"
        className={cn(card && 'flex-1')}
        onClick={() => setOpen('review')}
      >
        {request.status === 'PENDING' ? 'Review' : 'View'}
        <span className="sr-only">{name}</span>
      </Button>
      <Button
        variant="secondary"
        size="icon"
        aria-label={`Delete the request of ${name}`}
        className="text-danger"
        onClick={() => setOpen('delete')}
      >
        <Trash2 aria-hidden />
      </Button>

      {open === 'review' && <ReviewDrawer {...props} name={name} onClose={close} />}
      {open === 'delete' && (
        <DeleteDialog
          noun="request"
          id={request.id}
          resource="/student-verification"
          onClose={close}
          person={
            <Person
              name={name}
              email={request.user?.email}
              size="m"
              end={
                <Badge tone={tone} dot>
                  {label}
                </Badge>
              }
            />
          }
          hide={{
            title: 'Hide request',
            text: 'Removed from this list but kept in the database. The student can submit a new document.',
            notice: { title: 'Request hidden', text: `${name} can submit a new document.` },
          }}
          erase={{
            text: 'The request and its file are erased. The student can submit a new document. This cannot be undone.',
            notice: { title: 'Request deleted', text: `${name} can submit a new document.` },
          }}
        />
      )}
    </div>
  );
}

const checks = [
  'Name on the document matches the account',
  'University name and student ID are readable',
  'The card or letter is still valid',
];

function ReviewDrawer({
  request: listed,
  institution,
  degreeProgram,
  name,
  onClose,
}: Props & { name: string; onClose: () => void }) {
  // The list may be old: another admin can decide, or the student can send a new file.
  const { data: latest } = useApi<Verification>(`/student-verification/${listed.id}`);
  const request = latest ?? listed;
  const pending = request.status === 'PENDING';
  const { tone, label } = statusBadges[request.status];

  const formId = useId();
  const form = useForm<ReviewValues>({
    resolver: zodResolver(reviewSchema),
    defaultValues: { status: 'APPROVED', adminNote: '' },
  });
  const status = useWatch({ control: form.control, name: 'status' });
  const approving = status === 'APPROVED';
  const action = useAdminAction(onClose);

  const submit = form.handleSubmit(({ status: decision, adminNote }) =>
    action.run(
      () =>
        api(`/student-verification/${request.id}/review`, {
          method: 'PATCH',
          body: { status: decision, ...(adminNote && { adminNote }) },
        }),
      decision === 'APPROVED'
        ? { title: 'Student approved', text: `${name} can now apply to internships.` }
        : {
            title: 'Document rejected',
            text: `${name} can see your reason and send a new document.`,
          },
    ),
  );

  return (
    <Modal
      open
      variant="drawer"
      onClose={onClose}
      title={pending ? 'Review document' : 'Verification request'}
      footer={
        pending ? (
          <>
            <Button variant="secondary" onClick={onClose} disabled={action.pending}>
              Cancel
            </Button>
            <Button
              type="submit"
              form={formId}
              variant={approving ? 'primary' : 'danger'}
              loading={action.pending}
            >
              {approving ? 'Approve student' : 'Reject document'}
            </Button>
          </>
        ) : (
          <Button variant="secondary" onClick={onClose}>
            Close
          </Button>
        )
      }
    >
      <div className="flex flex-col gap-6">
        <Person
          name={name}
          email={listed.user?.email}
          size="m"
          end={
            <Badge tone={tone} dot>
              {label}
            </Badge>
          }
        />
        {latest && latest.status !== listed.status && (
          <Alert tone="info" title="This request changed after you opened the list" />
        )}
        <dl className="grid gap-5 sm:grid-cols-2">
          <Detail label="Institution">{institution}</Detail>
          <Detail label="Degree program">{degreeProgram}</Detail>
          {!pending && (
            <>
              <Detail label="Reviewed">
                {request.reviewedAt && formatDateTime(request.reviewedAt)}
              </Detail>
              <Detail label="Note to student">{request.adminNote}</Detail>
            </>
          )}
        </dl>
        <DocumentRow request={request} />
        {pending && (
          <form id={formId} noValidate onSubmit={submit} className="flex flex-col gap-6">
            <div className="flex flex-col gap-2 text-body-s">
              <p className="font-medium text-ink-2">Check before you decide</p>
              <ul className="flex flex-col gap-2 text-ink-2">
                {checks.map((check) => (
                  <li key={check} className="flex items-center gap-2">
                    <Circle aria-hidden className="size-4 shrink-0" />
                    {check}
                  </li>
                ))}
              </ul>
            </div>
            <Controller
              control={form.control}
              name="status"
              render={({ field }) => (
                <RadioCards
                  legend="Decision"
                  value={field.value}
                  disabled={action.pending}
                  onChange={(value) => {
                    field.onChange(value);
                    form.clearErrors('adminNote');
                  }}
                  options={[
                    {
                      value: 'APPROVED',
                      title: 'Approve',
                      text: 'The student can apply to internships right away.',
                    },
                    {
                      value: 'REJECTED',
                      title: 'Reject',
                      text: 'The student can send a new document.',
                    },
                  ]}
                />
              )}
            />
            <Textarea
              label={approving ? 'Note to student (optional)' : 'Reason for the student'}
              hint="Up to 255 characters. The student sees this note."
              readOnly={action.pending}
              error={form.formState.errors.adminNote?.message}
              {...form.register('adminNote')}
            />
            <FormAlert message={action.error} />
          </form>
        )}
      </div>
    </Modal>
  );
}
