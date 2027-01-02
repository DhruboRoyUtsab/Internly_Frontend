'use client';

import { useId, useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, useWatch } from 'react-hook-form';
import { useAdminAction } from '@/components/admin/admin-page';
import { FormAlert } from '@/components/auth/form-parts';
import { Button } from '@/components/ui/button';
import { Alert } from '@/components/ui/display';
import { Input, Textarea } from '@/components/ui/field';
import { Modal } from '@/components/ui/modal';
import { Person } from '@/components/ui/person';
import { api } from '@/lib/api/client';
import { formatMoney } from '@/lib/billing/billing';
import type { PaymentWithUser } from '@/lib/billing/types';
import { cn } from '@/lib/cn';
import { refundSchema, type RefundInput, type RefundValues } from '@/lib/validation/refund';

interface Props {
  payment: PaymentWithUser;
  /** What was not refunded yet. */
  left: number;
  name: string;
}

export function RefundPayment({ card = false, ...props }: Props & { card?: boolean }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button
        variant="secondary"
        size="m"
        className={cn(card && 'w-full')}
        onClick={() => setOpen(true)}
      >
        Refund
        <span className="sr-only">{props.name}</span>
      </Button>
      {open && <RefundDialog {...props} onClose={() => setOpen(false)} />}
    </>
  );
}

function RefundDialog({ payment, left, name, onClose }: Props & { onClose: () => void }) {
  const formId = useId();
  const { run, pending, error } = useAdminAction(onClose);
  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<RefundInput, unknown, RefundValues>({
    resolver: zodResolver(refundSchema(left)),
    defaultValues: { amount: left.toFixed(2), reason: '' },
  });
  const full = Number(useWatch({ control, name: 'amount' })) === left;

  const submit = handleSubmit(({ amount, reason }) =>
    run(
      () =>
        api(`/admin/payments/${payment.id}/refund`, {
          method: 'POST',
          body: { amount, ...(reason && { reason }) },
        }),
      {
        title: 'Payment refunded',
        text: `${formatMoney(amount, payment.currency)} goes back to ${name}.`,
      },
    ),
  );

  return (
    <Modal
      open
      onClose={onClose}
      title="Refund this payment?"
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={pending}>
            Cancel
          </Button>
          <Button type="submit" form={formId} variant="danger" loading={pending}>
            Refund
          </Button>
        </>
      }
    >
      <form id={formId} onSubmit={submit} noValidate className="flex flex-col gap-5 text-left">
        <Person name={name} email={payment.user?.email} size="m" />
        <Input
          label={`Amount in ${payment.currency}`}
          inputMode="decimal"
          hint={`${formatMoney(left, payment.currency)} can be refunded.`}
          error={errors.amount?.message}
          {...register('amount')}
        />
        <Textarea
          label="Reason (optional)"
          rows={3}
          error={errors.reason?.message}
          {...register('reason')}
        />
        <Alert
          tone={full ? 'warning' : 'info'}
          title={full ? 'Premium ends right away' : 'The student keeps Premium'}
        >
          {full
            ? 'Unless a later payment covers the current month.'
            : 'Only a full refund ends the subscription.'}
        </Alert>
        <FormAlert message={error} />
      </form>
    </Modal>
  );
}
