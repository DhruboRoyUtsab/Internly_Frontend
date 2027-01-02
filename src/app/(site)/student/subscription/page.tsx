import type { Metadata } from 'next';
import Link from 'next/link';
import { ExternalLink, Sparkles } from 'lucide-react';
import { PaymentBadge, SubscriptionBadge } from '@/components/billing/status-badges';
import { PersonalPage } from '@/components/layout/personal-page';
import { buttonStyles } from '@/components/ui/button';
import { Alert, Badge, Card, Detail } from '@/components/ui/display';
import { Table, Td, Th } from '@/components/ui/table';
import { requireRole } from '@/lib/auth/session';
import { formatMoney, receiptLink, subscriptionState } from '@/lib/billing/billing';
import { getMyPayments, getMySubscription } from '@/lib/billing/queries';
import type { Payment, Subscription } from '@/lib/billing/types';
import { formatDate, formatShortDate } from '@/lib/format';
import { CancelSubscription } from './cancel-subscription';
import { subscriptionHeading } from './heading';

export const metadata: Metadata = { title: subscriptionHeading.title };

export default async function SubscriptionPage() {
  const user = await requireRole('STUDENT');
  const [mine, payments] = await Promise.all([getMySubscription(), getMyPayments()]);
  const state = subscriptionState(mine);
  const { subscription } = mine;
  return (
    <PersonalPage {...subscriptionHeading} role={user.role}>
      {!subscription || state === 'none' ? (
        <NoPlan />
      ) : (
        <>
          {state === 'ending' && (
            <Alert tone="warning" title="Your subscription is cancelled">
              {subscription.currentPeriodEnd
                ? `You keep Premium until ${formatDate(subscription.currentPeriodEnd)}. You will not be charged again.`
                : 'You will not be charged again.'}
            </Alert>
          )}
          {state === 'pastDue' && (
            <Alert tone="danger" title="Your last payment failed">
              Premium is paused, and the card may be tried again. To pay with another card, cancel
              this subscription and then get Premium again.
            </Alert>
          )}
          <CurrentPlan subscription={subscription} state={state} />
        </>
      )}
      <History payments={payments} />
    </PersonalPage>
  );
}

function NoPlan() {
  return (
    <Card className="flex flex-col items-start gap-5">
      <div className="flex flex-col gap-1">
        <h2 className="text-h3">You are on the free plan</h2>
        <p className="text-body-s text-caption">
          Premium shows full internship details and recommendations that match your skills.
        </p>
      </div>
      <SeePremium>See Premium</SeePremium>
    </Card>
  );
}

function SeePremium({ children }: { children: string }) {
  return (
    <Link href="/pricing" className={buttonStyles()}>
      {children}
      <Sparkles aria-hidden />
    </Link>
  );
}

function CurrentPlan({
  subscription,
  state,
}: {
  subscription: Subscription;
  state: ReturnType<typeof subscriptionState>;
}) {
  const { plan, status, currentPeriodEnd, endedAt, createdAt } = subscription;
  const ended = state === 'ended';
  const end = ended ? (endedAt ?? currentPeriodEnd) : currentPeriodEnd;
  return (
    <Card className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="min-w-0 text-h3 wrap-break-word">{plan?.name ?? 'Premium'}</h2>
        {/* ACTIVE can also mean that the paid period ran out and no renewal arrived. */}
        {ended ? <Badge>Ended</Badge> : <SubscriptionBadge status={status} />}
      </div>
      <dl className="grid gap-5 sm:grid-cols-3">
        {plan && <Detail label="Price">{formatMoney(plan.price, plan.currency)} per month</Detail>}
        <Detail label="Started on">{formatDate(createdAt)}</Detail>
        {end && (
          <Detail label={ended ? 'Ended on' : state === 'active' ? 'Renews on' : 'Premium until'}>
            {formatDate(end)}
          </Detail>
        )}
      </dl>
      {state === 'active' && <CancelSubscription until={currentPeriodEnd} />}
      {state === 'pastDue' && <CancelSubscription until={null} paused />}
      {ended && (
        <div>
          <SeePremium>Get Premium again</SeePremium>
        </div>
      )}
    </Card>
  );
}

function amount(payment: Payment) {
  const refunded = Number(payment.refundedAmount);
  return (
    <>
      {formatMoney(payment.amount, payment.currency)}
      {refunded > 0 && (
        <span className="block text-note text-caption">
          {formatMoney(refunded, payment.currency)} refunded
        </span>
      )}
    </>
  );
}

function Receipt({ payment }: { payment: Payment }) {
  const href = receiptLink(payment);
  if (!href) return <span className="text-caption">Not available</span>;
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-2 font-medium text-primary hover:underline"
    >
      Open
      <ExternalLink aria-hidden className="size-4" />
      <span className="sr-only">receipt (opens in a new tab)</span>
    </a>
  );
}

function History({ payments }: { payments: Payment[] }) {
  return (
    <section className="flex flex-col gap-4">
      <h2 className="text-h3">Billing history</h2>
      {payments.length === 0 ? (
        <Card>
          <p className="text-body-s text-caption">Your payments will appear here.</p>
        </Card>
      ) : (
        <>
          <div className="hidden sm:block">
            <Table>
              <thead>
                <tr>
                  <Th>Date</Th>
                  <Th>Amount</Th>
                  <Th>Status</Th>
                  <Th>Receipt</Th>
                </tr>
              </thead>
              <tbody>
                {payments.map((payment) => (
                  <tr key={payment.id}>
                    <Td className="whitespace-nowrap">{formatShortDate(payment.createdAt)}</Td>
                    <Td className="font-semibold text-ink">{amount(payment)}</Td>
                    <Td>
                      <PaymentBadge status={payment.status} />
                    </Td>
                    <Td>
                      <Receipt payment={payment} />
                    </Td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </div>
          <ul className="flex flex-col gap-3 sm:hidden">
            {payments.map((payment) => (
              <li key={payment.id}>
                <Card className="flex flex-col gap-3 text-body-s">
                  <div className="flex items-start justify-between gap-4">
                    <div className="font-semibold">{amount(payment)}</div>
                    <PaymentBadge status={payment.status} />
                  </div>
                  <div className="flex items-center justify-between gap-4 text-ink-2">
                    {formatShortDate(payment.createdAt)}
                    {receiptLink(payment) && <Receipt payment={payment} />}
                  </div>
                </Card>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
