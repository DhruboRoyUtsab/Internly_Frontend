import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { Suspense } from 'react';
import { Banknote, CircleAlert, CircleCheck, Undo2 } from 'lucide-react';
import type { z } from 'zod';
import { AdminPage } from '@/components/admin/admin-page';
import { LoadError } from '@/components/admin/load-error';
import { PaymentBadge } from '@/components/billing/status-badges';
import { buttonStyles } from '@/components/ui/button';
import { Card, Stat } from '@/components/ui/display';
import { FilterTabs } from '@/components/ui/filter-tabs';
import { Person } from '@/components/ui/person';
import { EmptyState, ListSkeleton } from '@/components/ui/states';
import { Pagination, Table, Td, Th } from '@/components/ui/table';
import { PAGE_SIZE, paymentFilters, queryString } from '@/lib/admin/filters';
import { orUndefined } from '@/lib/admin/queries';
import { formatAmounts, formatMoney, paymentBadges, refundable } from '@/lib/billing/billing';
import { getBillingOverview, listPayments } from '@/lib/billing/queries';
import type { BillingOverview, PaymentWithUser } from '@/lib/billing/types';
import { formatDateTime } from '@/lib/format';
import { RefundPayment } from './refund-payment';

export const metadata: Metadata = { title: 'Payments' };

const tabs = [
  { value: '', label: 'All' },
  ...(['SUCCEEDED', 'PARTIALLY_REFUNDED', 'REFUNDED', 'FAILED'] as const).map((value) => ({
    value,
    label: paymentBadges[value].label,
  })),
];

export default async function PaymentsPage({ searchParams }: PageProps<'/admin/payments'>) {
  const filters = paymentFilters.parse(await searchParams);
  return (
    <AdminPage title="Payments" description="Every Premium payment. Refund one from here.">
      <Suspense fallback={<PaymentStats />}>
        <LoadedStats />
      </Suspense>
      <FilterTabs
        label="Status"
        pathname="/admin/payments"
        param="status"
        value={filters.status}
        options={tabs}
      />
      <Suspense key={queryString(filters)} fallback={<ListSkeleton rows={PAGE_SIZE} />}>
        <PaymentList filters={filters} />
      </Suspense>
    </AdminPage>
  );
}

async function LoadedStats() {
  return <PaymentStats overview={await orUndefined(getBillingOverview())} />;
}

function PaymentStats({ overview }: { overview?: BillingOverview }) {
  const money = (field: 'total' | 'refunded') =>
    overview
      ? formatAmounts(
          overview.revenue.map((entry) => ({ amount: entry[field], currency: entry.currency })),
        )
      : '–';
  return (
    <div className="grid grid-cols-2 gap-3 lg:gap-5 xl:grid-cols-4">
      <Stat icon={Banknote} label="Revenue after refunds" value={money('total')} />
      <Stat icon={Undo2} label="Refunded" value={money('refunded')} />
      <Stat icon={CircleCheck} label="Paid" value={overview?.successfulPayments ?? '–'} />
      <Stat icon={CircleAlert} label="Failed" value={overview?.failedPayments ?? '–'} />
    </div>
  );
}

/** What happened to the payment besides its status. */
function note({ refundedAmount, currency, refundReason, failureReason }: PaymentWithUser) {
  if (Number(refundedAmount) > 0) {
    return [`${formatMoney(refundedAmount, currency)} refunded`, refundReason]
      .filter(Boolean)
      .join(': ');
  }
  return failureReason;
}

async function PaymentList({ filters }: { filters: z.infer<typeof paymentFilters> }) {
  const result = await orUndefined(listPayments({ ...filters, limit: PAGE_SIZE }));
  if (!result) return <LoadError what="payments" />;

  const { items, meta } = result;
  const { status } = filters;
  if (meta.total === 0) {
    return (
      <EmptyState
        icon={Banknote}
        title={status ? 'No payments with this status' : 'No payments yet'}
        action={
          status && (
            <Link
              href="/admin/payments"
              className={buttonStyles({ variant: 'secondary', size: 'm' })}
            >
              Show all
            </Link>
          )
        }
      >
        Payments appear here when students get Premium.
      </EmptyState>
    );
  }
  if (items.length === 0) {
    redirect(`/admin/payments?${queryString({ status, page: meta.totalPages })}`);
  }

  const rows = items.map((payment) => ({
    payment,
    name: payment.user?.fullName ?? 'Hidden account',
    email: payment.user?.email,
    left: refundable(payment),
    about: note(payment),
  }));
  const pagination = (
    <Pagination
      meta={meta}
      pathname="/admin/payments"
      query={status ? { status } : {}}
      noun="payments"
    />
  );

  return (
    <>
      <div className="hidden md:block">
        <Table footer={pagination}>
          <thead>
            <tr>
              <Th>Student</Th>
              <Th>Amount</Th>
              <Th>Status</Th>
              <Th>Date</Th>
              <Th pinned className="text-right">
                Actions
              </Th>
            </tr>
          </thead>
          <tbody>
            {rows.map(({ payment, name, email, left, about }) => (
              <tr key={payment.id}>
                <Td className="min-w-56">
                  <Person name={name} email={email} />
                </Td>
                <Td className="max-w-60">
                  <span className="font-semibold text-ink">
                    {formatMoney(payment.amount, payment.currency)}
                  </span>
                  {about && (
                    <span className="block text-note wrap-break-word text-caption">{about}</span>
                  )}
                </Td>
                <Td>
                  <PaymentBadge status={payment.status} />
                </Td>
                <Td className="whitespace-nowrap">{formatDateTime(payment.createdAt)}</Td>
                <Td pinned className="text-right">
                  {left > 0 && <RefundPayment payment={payment} left={left} name={name} />}
                </Td>
              </tr>
            ))}
          </tbody>
        </Table>
      </div>

      <ul className="flex flex-col gap-5 md:hidden">
        {rows.map(({ payment, name, email, left, about }) => (
          <li key={payment.id}>
            <Card className="flex flex-col gap-4">
              <Person name={name} email={email} end={<PaymentBadge status={payment.status} />} />
              <p className="text-note wrap-break-word text-ink-2">
                {formatMoney(payment.amount, payment.currency)} ·{' '}
                {formatDateTime(payment.createdAt)}
                {about && <span className="block text-caption">{about}</span>}
              </p>
              {left > 0 && <RefundPayment payment={payment} left={left} name={name} card />}
            </Card>
          </li>
        ))}
      </ul>
      <div className="md:hidden">{pagination}</div>
    </>
  );
}
