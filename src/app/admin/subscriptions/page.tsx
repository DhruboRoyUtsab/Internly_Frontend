import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { Suspense } from 'react';
import { RefreshCw, Users } from 'lucide-react';
import type { z } from 'zod';
import { AdminPage } from '@/components/admin/admin-page';
import { LoadError } from '@/components/admin/load-error';
import { SubscriptionBadge } from '@/components/billing/status-badges';
import { buttonStyles } from '@/components/ui/button';
import { Badge, Card, Stat } from '@/components/ui/display';
import { FilterTabs } from '@/components/ui/filter-tabs';
import { Person } from '@/components/ui/person';
import { EmptyState, ListSkeleton } from '@/components/ui/states';
import { Pagination, Table, Td, Th } from '@/components/ui/table';
import { PAGE_SIZE, queryString, subscriptionFilters } from '@/lib/admin/filters';
import { orUndefined } from '@/lib/admin/queries';
import { isExpiredActive, subscriptionBadges } from '@/lib/billing/billing';
import { getBillingOverview, listSubscriptions } from '@/lib/billing/queries';
import type { BillingOverview, SubscriptionWithUser } from '@/lib/billing/types';
import { formatShortDate } from '@/lib/format';
import { EndSubscription } from './end-subscription';

export const metadata: Metadata = { title: 'Subscriptions' };

const tabs = [
  { value: '', label: 'All' },
  ...(['ACTIVE', 'PAST_DUE', 'CANCELED'] as const).map((value) => ({
    value,
    label: subscriptionBadges[value].label,
  })),
];

export default async function SubscriptionsPage({
  searchParams,
}: PageProps<'/admin/subscriptions'>) {
  const filters = subscriptionFilters.parse(await searchParams);
  return (
    <AdminPage title="Subscriptions" description="Who has Premium, and until when. Newest first.">
      <Suspense fallback={<SubscriptionStats />}>
        <LoadedStats />
      </Suspense>
      <FilterTabs
        label="Status"
        pathname="/admin/subscriptions"
        param="status"
        value={filters.status}
        options={tabs}
      />
      <Suspense key={queryString(filters)} fallback={<ListSkeleton rows={PAGE_SIZE} />}>
        <SubscriptionList filters={filters} />
      </Suspense>
    </AdminPage>
  );
}

async function LoadedStats() {
  return <SubscriptionStats overview={await orUndefined(getBillingOverview())} />;
}

function SubscriptionStats({ overview }: { overview?: BillingOverview }) {
  return (
    <div className="grid grid-cols-2 gap-3 lg:gap-5">
      <Stat icon={Users} label="Have Premium now" value={overview?.activeSubscribers ?? '–'} />
      <Stat icon={RefreshCw} label="Ever subscribed" value={overview?.totalSubscribers ?? '–'} />
    </div>
  );
}

/** When the paid period ends, or ended. */
function periodText(
  { status, currentPeriodEnd, cancelAtPeriodEnd, endedAt }: SubscriptionWithUser,
  expired: boolean,
) {
  if (expired || status === 'CANCELED' || status === 'EXPIRED') {
    const end = endedAt ?? currentPeriodEnd;
    return end ? `Ended ${formatShortDate(end)}` : 'Ended';
  }
  if (!currentPeriodEnd) return 'No end date';
  return `${cancelAtPeriodEnd ? 'Ends' : 'Until'} ${formatShortDate(currentPeriodEnd)}`;
}

function StatusBadge({
  subscription,
  expired,
}: {
  subscription: SubscriptionWithUser;
  expired: boolean;
}) {
  return expired ? <Badge>Ended</Badge> : <SubscriptionBadge status={subscription.status} />;
}

async function SubscriptionList({ filters }: { filters: z.infer<typeof subscriptionFilters> }) {
  const result = await orUndefined(listSubscriptions({ ...filters, limit: PAGE_SIZE }));
  if (!result) return <LoadError what="subscriptions" />;

  const { items, meta } = result;
  const { status } = filters;
  if (meta.total === 0) {
    return (
      <EmptyState
        icon={RefreshCw}
        title={status ? 'No subscriptions with this status' : 'No subscriptions yet'}
        action={
          status && (
            <Link
              href="/admin/subscriptions"
              className={buttonStyles({ variant: 'secondary', size: 'm' })}
            >
              Show all
            </Link>
          )
        }
      >
        Students appear here when they get Premium.
      </EmptyState>
    );
  }
  if (items.length === 0) {
    redirect(`/admin/subscriptions?${queryString({ status, page: meta.totalPages })}`);
  }

  const rows = items.map((subscription) => {
    const expired = isExpiredActive(subscription);
    return {
      subscription,
      expired,
      name: subscription.user?.fullName ?? 'Hidden account',
      email: subscription.user?.email,
      plan: subscription.plan?.name ?? 'Premium',
      canEnd: !expired && ['ACTIVE', 'PAST_DUE'].includes(subscription.status),
    };
  });
  const pagination = (
    <Pagination
      meta={meta}
      pathname="/admin/subscriptions"
      query={status ? { status } : {}}
      noun="subscriptions"
    />
  );

  return (
    <>
      <div className="hidden md:block">
        <Table footer={pagination}>
          <thead>
            <tr>
              <Th>Student</Th>
              <Th>Plan</Th>
              <Th>Status</Th>
              <Th>Period</Th>
              <Th>Started</Th>
              <Th pinned className="text-right">
                Actions
              </Th>
            </tr>
          </thead>
          <tbody>
            {rows.map(({ subscription, expired, name, email, plan, canEnd }) => (
              <tr key={subscription.id}>
                <Td className="min-w-56">
                  <Person name={name} email={email} />
                </Td>
                <Td>{plan}</Td>
                <Td>
                  <StatusBadge subscription={subscription} expired={expired} />
                </Td>
                <Td className="whitespace-nowrap">{periodText(subscription, expired)}</Td>
                <Td className="whitespace-nowrap">{formatShortDate(subscription.createdAt)}</Td>
                <Td pinned className="text-right">
                  {canEnd && <EndSubscription id={subscription.id} name={name} email={email} />}
                </Td>
              </tr>
            ))}
          </tbody>
        </Table>
      </div>

      <ul className="flex flex-col gap-5 md:hidden">
        {rows.map(({ subscription, expired, name, email, plan, canEnd }) => (
          <li key={subscription.id}>
            <Card className="flex flex-col gap-4">
              <Person
                name={name}
                email={email}
                end={<StatusBadge subscription={subscription} expired={expired} />}
              />
              <p className="text-note wrap-break-word text-ink-2">
                {plan} · {periodText(subscription, expired)}
              </p>
              {canEnd && <EndSubscription id={subscription.id} name={name} email={email} card />}
            </Card>
          </li>
        ))}
      </ul>
      <div className="md:hidden">{pagination}</div>
    </>
  );
}
