'use client';

import { useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { FormAlert } from '@/components/auth/form-parts';
import { Button } from '@/components/ui/button';
import { Alert, Card } from '@/components/ui/display';
import { Textarea } from '@/components/ui/field';
import { RadioCards } from '@/components/ui/radio-cards';
import { api } from '@/lib/api/client';
import { ApiError } from '@/lib/api/envelope';
import type { NextStatus } from '@/lib/applications/status';
import { applyServerError } from '@/lib/forms';
import { statusSchema, type StatusValues } from '@/lib/validation/application';

export function StatusForm({
  applicationId,
  options,
  listPath,
}: {
  applicationId: string;
  options: { value: NextStatus; title: string; text: string }[];
  listPath: string;
}) {
  const router = useRouter();
  const [isLeaving, startLeaving] = useTransition();
  const form = useForm<StatusValues>({
    resolver: zodResolver(statusSchema),
    defaultValues: { status: options[0].value, note: '' },
  });
  const status = useWatch({ control: form.control, name: 'status' });
  const { errors, isSubmitting } = form.formState;
  const busy = isSubmitting || isLeaving;

  const submit = form.handleSubmit(async (values) => {
    try {
      await api(`/applications/${applicationId}/status`, {
        method: 'PATCH',
        body: { status: values.status, ...(values.note && { note: values.note }) },
      });
    } catch (error) {
      // 409: the status was changed in the meantime, e.g. in another tab.
      if (error instanceof ApiError && error.status === 409) {
        form.setError('root.conflict', { message: 'This status cannot be used' });
      } else {
        applyServerError(form, error);
      }
      return;
    }
    startLeaving(() => router.push(`${listPath}?updated=${applicationId}`));
  });

  return (
    <Card>
      <form method="post" noValidate onSubmit={submit} className="flex flex-col gap-5">
        <div className="flex flex-col gap-1">
          <h2 className="text-h3">Move to next step</h2>
          <p className="text-body-s text-caption">
            The student gets an email and an app notification, unless they turned those off.
          </p>
        </div>
        {errors.root?.conflict && (
          <Alert tone="danger" title="This status cannot be used">
            <p>The application changed since you opened it.</p>
            <button
              type="button"
              disabled={isLeaving}
              onClick={() => startLeaving(() => router.refresh())}
              className="font-semibold text-ink underline"
            >
              Show the new status
            </button>
          </Alert>
        )}
        <Controller
          control={form.control}
          name="status"
          render={({ field }) => (
            <RadioCards
              legend="New status"
              hideLegend
              options={options}
              value={field.value}
              onChange={field.onChange}
              disabled={busy}
            />
          )}
        />
        <Textarea
          label="Note to student (optional)"
          placeholder="Add a short note"
          hint="Up to 500 characters."
          readOnly={busy}
          className="read-only:bg-page read-only:text-caption"
          error={errors.note?.message}
          {...form.register('note')}
        />
        <FormAlert message={errors.root?.server?.message} />
        <Button
          type="submit"
          loading={busy}
          variant={status === 'REJECTED' ? 'danger' : 'primary'}
          className="w-full"
        >
          {busy ? 'Updating…' : status === 'REJECTED' ? 'Reject application' : 'Update status'}
        </Button>
      </form>
    </Card>
  );
}
