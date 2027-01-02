'use client';

import { useId, useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { Plus } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { useAdminAction } from '@/components/admin/admin-page';
import { FormAlert } from '@/components/auth/form-parts';
import { Button } from '@/components/ui/button';
import { Input, Textarea } from '@/components/ui/field';
import { Modal } from '@/components/ui/modal';
import { api } from '@/lib/api/client';
import type { Plan } from '@/lib/billing/types';
import { planSchema, type PlanInput, type PlanValues } from '@/lib/validation/plan';

export function NewPlan() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>
        <Plus aria-hidden />
        Add plan
      </Button>
      {open && <PlanDialog onClose={() => setOpen(false)} />}
    </>
  );
}

export function PlanActions({ plan }: { plan: Plan }) {
  const [dialog, setDialog] = useState<'edit' | 'hide'>();
  const show = useAdminAction();
  const close = () => setDialog(undefined);
  return (
    <div className="flex gap-2">
      <Button
        variant="secondary"
        size="m"
        className="flex-1"
        aria-label={`Edit ${plan.name}`}
        onClick={() => setDialog('edit')}
      >
        Edit
      </Button>
      {plan.isActive ? (
        <Button
          variant="secondary"
          size="m"
          className="flex-1"
          aria-label={`Stop selling ${plan.name}`}
          onClick={() => setDialog('hide')}
        >
          Stop selling
        </Button>
      ) : (
        <Button
          variant="secondary"
          size="m"
          className="flex-1"
          aria-label={`Sell ${plan.name} again`}
          loading={show.pending}
          onClick={() =>
            show.run(
              () =>
                api(`/subscription-plans/${plan.id}`, {
                  method: 'PATCH',
                  body: { isActive: true },
                }),
              { title: 'Plan on sale', text: `Students can buy ${plan.name} again.` },
            )
          }
        >
          Sell again
        </Button>
      )}
      {dialog === 'edit' && <PlanDialog plan={plan} onClose={close} />}
      {dialog === 'hide' && <HideDialog plan={plan} onClose={close} />}
    </div>
  );
}

function PlanDialog({ plan, onClose }: { plan?: Plan; onClose: () => void }) {
  const formId = useId();
  const { run, pending, error } = useAdminAction(onClose);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<PlanInput, unknown, PlanValues>({
    resolver: zodResolver(planSchema),
    defaultValues: {
      name: plan?.name ?? '',
      description: plan?.description ?? '',
      price: plan ? String(plan.price) : '',
      currency: plan?.currency ?? 'USD',
    },
  });

  const submit = handleSubmit((body) =>
    run(
      () =>
        plan
          ? api(`/subscription-plans/${plan.id}`, { method: 'PATCH', body })
          : api('/subscription-plans', { method: 'POST', body }),
      plan
        ? { title: 'Plan saved', text: `${body.name} was updated.` }
        : { title: 'Plan added', text: `Students can buy ${body.name} now.` },
    ),
  );

  return (
    <Modal
      open
      onClose={onClose}
      title={plan ? 'Edit plan' : 'Add a plan'}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={pending}>
            Cancel
          </Button>
          <Button type="submit" form={formId} loading={pending}>
            {plan ? 'Save plan' : 'Add plan'}
          </Button>
        </>
      }
    >
      <form id={formId} onSubmit={submit} noValidate className="flex flex-col gap-5">
        <Input label="Name" error={errors.name?.message} {...register('name')} />
        <Textarea
          label="Description"
          error={errors.description?.message}
          {...register('description')}
        />
        <div className="grid grid-cols-2 gap-4">
          <Input
            label="Price per month"
            inputMode="decimal"
            placeholder="4.99"
            error={errors.price?.message}
            {...register('price')}
          />
          <Input
            label="Currency"
            maxLength={3}
            error={errors.currency?.message}
            {...register('currency')}
          />
        </div>
        {plan && (
          <p className="text-note text-caption">
            A new price counts for new subscriptions. Students who pay through Stripe keep their old
            price.
          </p>
        )}
        <FormAlert message={error} />
      </form>
    </Modal>
  );
}

function HideDialog({ plan, onClose }: { plan: Plan; onClose: () => void }) {
  const { run, pending, error } = useAdminAction(onClose);
  return (
    <Modal
      open
      onClose={onClose}
      title="Stop selling this plan?"
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={pending}>
            Cancel
          </Button>
          <Button
            variant="danger"
            loading={pending}
            onClick={() =>
              run(() => api(`/subscription-plans/${plan.id}`, { method: 'DELETE' }), {
                title: 'Plan hidden',
                text: `New students can no longer buy ${plan.name}.`,
              })
            }
          >
            Stop selling
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-5">
        <p className="wrap-break-word text-ink-2">
          {plan.name} disappears from the Premium page. Students who have it keep it, and it keeps
          renewing. You can sell it again later.
        </p>
        <FormAlert message={error} />
      </div>
    </Modal>
  );
}
