import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';
import { Ban, Briefcase, Clock, Plus, Users } from 'lucide-react';
import { LoadError } from '@/components/admin/load-error';
import { ColumnChart } from '@/components/charts';
import { BarList } from '@/components/charts/bar-list';
import { ChartCard, ChartCardSkeleton } from '@/components/charts/chart-card';
import { buttonStyles } from '@/components/ui/button';
import { PageHeading, Stat } from '@/components/ui/display';
import { EmptyState } from '@/components/ui/states';
import { orUndefined } from '@/lib/admin/queries';
import { serverApi } from '@/lib/api/server';
import { statusName, weekPoint, type RecruiterDashboard } from '@/lib/recruiter/dashboard';

export const metadata: Metadata = { title: 'Overview' };

const post = (
  <Link href="/recruiter/internships/new" className={buttonStyles()}>
    Post internship
    <Plus aria-hidden />
  </Link>
);

export default function RecruiterDashboardPage() {
  return (
    <>
      <PageHeading title="Overview" description="How your internships are doing." action={post} />
      <Suspense fallback={<Loading />}>
        <Numbers />
      </Suspense>
    </>
  );
}

const cards = 'grid grid-cols-2 gap-3 lg:gap-5 xl:grid-cols-4';
const charts = 'grid items-start gap-5 lg:grid-cols-2';

function Loading() {
  return (
    <>
      <div className={cards}>
        <Stat icon={Briefcase} label="Open" value="–" />
        <Stat icon={Ban} label="Closed" value="–" />
        <Stat icon={Users} label="Applicants" value="–" />
        <Stat icon={Clock} label="Waiting for review" value="–" />
      </div>
      <div className={charts}>
        <ChartCardSkeleton />
        <ChartCardSkeleton />
      </div>
    </>
  );
}

async function Numbers() {
  const data = await orUndefined(serverApi<RecruiterDashboard>('/recruiters/dashboard'));
  if (!data) return <LoadError what="your overview" />;
  const { open, closed, applicants, waiting, weekly, byStatus } = data;

  return (
    <>
      <div className={cards}>
        <Stat icon={Briefcase} label="Open" value={open} />
        <Stat icon={Ban} label="Closed" value={closed} />
        <Stat icon={Users} label="Applicants" value={applicants} />
        <Stat icon={Clock} label="Waiting for review" value={waiting} />
      </div>
      {applicants === 0 ? (
        <EmptyState icon={Users} title="No applications yet">
          Charts appear here after the first student applies.
        </EmptyState>
      ) : (
        <div className={charts}>
          <ChartCard title="Applications per week" description="Last 6 weeks">
            <ColumnChart noun="applications" data={weekly.map(weekPoint)} />
          </ChartCard>
          <ChartCard
            title="Applications by status"
            description={`All ${applicants} application${applicants === 1 ? '' : 's'}`}
          >
            <BarList
              data={byStatus.map(({ status, count }) => ({
                label: statusName(status),
                value: count,
              }))}
            />
          </ChartCard>
        </div>
      )}
    </>
  );
}
