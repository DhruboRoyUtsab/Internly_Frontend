import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';
import { Banknote, Briefcase, CircleCheck, Clock, Users } from 'lucide-react';
import { AdminPage } from '@/components/admin/admin-page';
import { LoadError } from '@/components/admin/load-error';
import { ColumnChart, DonutChart, TrendChart } from '@/components/charts';
import { ChartCard, ChartCardSkeleton } from '@/components/charts/chart-card';
import { buttonStyles } from '@/components/ui/button';
import { Card, Stat } from '@/components/ui/display';
import { Person } from '@/components/ui/person';
import { EmptyState } from '@/components/ui/states';
import {
  countOpenInternships,
  countUsers,
  getRevenue,
  getSignUps,
  listVerifications,
  orUndefined,
} from '@/lib/admin/queries';
import { formatAmounts } from '@/lib/billing/billing';
import { formatMonth, formatShortDate } from '@/lib/format';
import { documentLink, submittedAt } from '@/lib/student/verification';

export const metadata: Metadata = { title: 'Overview' };

/** Every card loads and fails on its own. */
export default function OverviewPage() {
  return (
    <AdminPage
      title="Overview"
      description="Accounts, internships, verification requests and revenue at a glance."
    >
      <div className="grid grid-cols-2 gap-3 lg:gap-5 xl:grid-cols-4">
        <Suspense fallback={<Stat icon={Users} label="Total users" value="–" />}>
          <TotalUsers />
        </Suspense>
        <Suspense fallback={<Stat icon={Briefcase} label="Open internships" value="–" />}>
          <OpenInternships />
        </Suspense>
        <Suspense fallback={<Stat icon={Clock} label="Waiting for review" value="–" />}>
          <WaitingCount />
        </Suspense>
        <Suspense fallback={<Stat icon={Banknote} label="Revenue this month" value="–" />}>
          <RevenueThisMonth />
        </Suspense>
      </div>
      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_352px]">
        <Suspense fallback={<ChartCardSkeleton />}>
          <SignUps />
        </Suspense>
        <Suspense fallback={<ChartCardSkeleton />}>
          <UsersByRole />
        </Suspense>
      </div>
      <div className="grid gap-5 xl:grid-cols-2">
        <Suspense fallback={<ChartCardSkeleton />}>
          <Revenue />
        </Suspense>
        <Suspense fallback={<ChartCardSkeleton />}>
          <WaitingList />
        </Suspense>
      </div>
    </AdminPage>
  );
}

async function TotalUsers() {
  const count = await orUndefined(countUsers({}));
  return <Stat icon={Users} label="Total users" value={count ?? '–'} />;
}

async function OpenInternships() {
  const count = await orUndefined(countOpenInternships());
  return <Stat icon={Briefcase} label="Open internships" value={count ?? '–'} />;
}

async function pendingRequests() {
  const requests = await orUndefined(listVerifications());
  return requests?.filter((request) => request.status === 'PENDING');
}

async function WaitingCount() {
  const pending = await pendingRequests();
  return <Stat icon={Clock} label="Waiting for review" value={pending?.length ?? '–'} />;
}

async function RevenueThisMonth() {
  const series = await orUndefined(getRevenue());
  const amounts = series?.map(({ currency, months }) => ({
    currency,
    amount: months.at(-1)?.amount ?? 0,
  }));
  return (
    <Stat
      icon={Banknote}
      label="Revenue this month"
      value={amounts ? formatAmounts(amounts) : '–'}
    />
  );
}

async function SignUps() {
  const months = await orUndefined(getSignUps());
  if (!months) return <LoadError what="sign-ups" />;
  return (
    <ChartCard title="Sign-ups per month" description="New accounts, last 6 months">
      <TrendChart
        noun="sign-ups"
        data={months.map(({ month, count }) => ({ ...formatMonth(month), value: count }))}
      />
    </ChartCard>
  );
}

async function UsersByRole() {
  const counts = await orUndefined(
    Promise.all([
      countUsers({ role: 'STUDENT' }),
      countUsers({ role: 'RECRUITER' }),
      countUsers({ role: 'ADMIN' }),
    ]),
  );
  if (!counts) return <LoadError what="users by role" />;
  const [students, recruiters, admins] = counts;
  return (
    <ChartCard title="Users by role" description="All accounts">
      <DonutChart
        noun="users"
        data={[
          { label: 'Students', value: students },
          { label: 'Recruiters', value: recruiters },
          { label: 'Admins', value: admins },
        ]}
      />
    </ChartCard>
  );
}

async function Revenue() {
  const all = await orUndefined(getRevenue());
  if (!all) return <LoadError what="revenue" />;
  const series = all.filter(({ months }) => months.some(({ amount }) => amount !== 0));
  if (series.length === 0) {
    return (
      <EmptyState icon={Banknote} title="No payments yet">
        Revenue appears here after the first Premium payment.
      </EmptyState>
    );
  }
  return series.map(({ currency, months }) => (
    <ChartCard
      key={currency}
      title="Revenue per month"
      description={`Payments minus refunds, in ${currency}`}
    >
      <ColumnChart
        noun="Revenue"
        currency={currency}
        data={months.map(({ month, amount }) => ({ ...formatMonth(month), value: amount }))}
      />
    </ChartCard>
  ));
}

async function WaitingList() {
  const pending = await pendingRequests();
  if (!pending) return <LoadError what="verification requests" />;
  if (pending.length === 0) {
    return (
      <EmptyState icon={CircleCheck} title="Nothing to review">
        New verification requests appear here.
      </EmptyState>
    );
  }
  const oldest = pending
    .toSorted((a, b) => submittedAt(a).localeCompare(submittedAt(b)))
    .slice(0, 4);
  const reviewAll = '/admin/verifications?status=PENDING';
  return (
    <Card className="flex min-w-0 flex-col gap-3">
      <div className="flex items-center justify-between gap-4">
        <h2 className="text-h3">Waiting for review</h2>
        <Link href={reviewAll} className="text-body-s font-semibold text-primary hover:underline">
          View all
        </Link>
      </div>
      <ul className="flex flex-col">
        {oldest.map((request) => {
          const name = request.user?.fullName ?? 'Hidden account';
          return (
            <li key={request.id} className="border-t border-line py-3 last:pb-0">
              <Person
                name={name}
                email={`${documentLink(request).name} · ${formatShortDate(submittedAt(request))}`}
                end={
                  <Link
                    href={reviewAll}
                    className={buttonStyles({ variant: 'secondary', size: 'm' })}
                  >
                    Review
                    <span className="sr-only">{name}</span>
                  </Link>
                }
              />
            </li>
          );
        })}
      </ul>
    </Card>
  );
}
