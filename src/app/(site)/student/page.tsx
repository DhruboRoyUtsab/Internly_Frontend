import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense, type ReactNode } from 'react';
import { ArrowRight, Bookmark, CircleCheck, Clock, FileText } from 'lucide-react';
import { LoadError } from '@/components/admin/load-error';
import { StatusBadge } from '@/components/applications/status-badge';
import { ColumnChart, RowChart } from '@/components/charts';
import { ChartCard, ChartCardSkeleton } from '@/components/charts/chart-card';
import { PersonalPage } from '@/components/layout/personal-page';
import { buttonStyles } from '@/components/ui/button';
import { Alert, Card, Stat } from '@/components/ui/display';
import { EmptyState } from '@/components/ui/states';
import { orUndefined } from '@/lib/admin/queries';
import { listAllMyApplications } from '@/lib/applications/queries';
import type { Application } from '@/lib/applications/types';
import { cn } from '@/lib/cn';
import { formatShortDate } from '@/lib/format';
import { listAllSavedInternships } from '@/lib/saved/queries';
import type { SavedInternship } from '@/lib/saved/types';
import {
  byStatus,
  closingSoon,
  perWeek,
  summarize,
  verificationNotice,
} from '@/lib/student/dashboard';
import { getMyVerification } from '@/lib/student/queries';

export const metadata: Metadata = { title: 'Dashboard' };

const LIST_LENGTH = 4;

export default function DashboardPage() {
  return (
    <PersonalPage
      role="STUDENT"
      title="Dashboard"
      description="Your applications and saved internships in one place."
      action={
        <Link href="/internships" className={buttonStyles({ className: 'w-full sm:w-auto' })}>
          Find internships
          <ArrowRight aria-hidden />
        </Link>
      }
    >
      <Suspense fallback={<OverviewSkeleton />}>
        <Overview />
      </Suspense>
    </PersonalPage>
  );
}

/** What loaded is shown; what failed says so in its own place. */
async function Overview() {
  const [applications, saved, verification] = await Promise.all([
    orUndefined(listAllMyApplications()),
    orUndefined(listAllSavedInternships()),
    orUndefined(getMyVerification()),
  ]);
  if (!applications && !saved) return <LoadError what="your dashboard" />;

  const notice = verification === undefined ? null : verificationNotice(verification);
  return (
    <>
      {notice && (
        <Alert title={notice.title}>
          <p>{notice.text}</p>
          <Link href="/student/verification" className="font-semibold text-ink underline">
            {notice.link}
          </Link>
        </Alert>
      )}
      <Summary {...(applications && summarize(applications))} saved={saved?.length} />
      <div className="grid gap-5 md:grid-cols-2">
        <Applications applications={applications} />
        {/* Without the list of applications beside it, this one fills the row. */}
        <div className={cn('grid', !applications?.length && 'md:col-span-2')}>
          <Saved saved={saved} />
        </div>
      </div>
    </>
  );
}

function Summary({
  applied = '–',
  inProgress = '–',
  offers = '–',
  saved = '–',
}: Partial<Record<'applied' | 'inProgress' | 'offers' | 'saved', ReactNode>>) {
  return (
    <div className="grid grid-cols-2 gap-3 lg:gap-5 xl:grid-cols-4">
      <Stat icon={FileText} label="Applied" value={applied} />
      <Stat icon={Clock} label="In progress" value={inProgress} />
      <Stat icon={CircleCheck} label="Offers" value={offers} />
      <Stat icon={Bookmark} label="Saved" value={saved} />
    </div>
  );
}

function Applications({ applications }: { applications?: Application[] }) {
  if (!applications) {
    return (
      <Wide>
        <LoadError what="your applications" />
      </Wide>
    );
  }
  if (applications.length === 0) {
    return (
      <Wide>
        <EmptyState
          icon={FileText}
          title="No applications yet"
          action={
            <Link href="/internships" className={buttonStyles({ variant: 'secondary', size: 'm' })}>
              Find internships
            </Link>
          }
        >
          Your charts and latest applications appear here after you apply.
        </EmptyState>
      </Wide>
    );
  }

  const total = applications.length;
  return (
    <>
      <ChartCard title="Applications per week" description="Last 6 weeks">
        <ColumnChart noun="applications" data={perWeek(applications)} />
      </ChartCard>
      <ChartCard
        title="Applications by status"
        description={total === 1 ? 'Your one application' : `All ${total} applications`}
      >
        <RowChart noun="applications" data={byStatus(applications)} />
      </ChartCard>
      <ListCard title="Latest applications" href="/student/applications">
        {applications.slice(0, LIST_LENGTH).map(({ id, internship, appliedAt, status }) => (
          <ListRow
            key={id}
            // The API has no details once the internship was deleted.
            href={internship && `/student/applications/${id}`}
            title={internship?.title ?? 'Removed internship'}
            text={[internship?.companyName, formatShortDate(appliedAt)].filter(Boolean).join(' · ')}
            end={<StatusBadge status={status} />}
          />
        ))}
      </ListCard>
    </>
  );
}

function Saved({ saved }: { saved?: SavedInternship[] }) {
  if (!saved) return <LoadError what="your saved internships" />;
  const open = closingSoon(saved);
  if (open.length === 0) {
    return (
      <EmptyState
        icon={Bookmark}
        title={saved.length === 0 ? 'Nothing saved yet' : 'No open internships saved'}
      >
        {saved.length === 0
          ? 'Save an internship to see its deadline here.'
          : 'The ones you saved no longer accept applications.'}
      </EmptyState>
    );
  }
  return (
    <ListCard title="Saved, closing soon" href="/student/saved">
      {open.slice(0, LIST_LENGTH).map(({ id, title, companyName, deadline }) => (
        <ListRow
          key={id}
          href={`/internships/${id}`}
          title={title}
          text={`${companyName} · Apply by ${formatShortDate(deadline)}`}
        />
      ))}
    </ListCard>
  );
}

const Wide = ({ children }: { children: ReactNode }) => (
  <div className="md:col-span-2">{children}</div>
);

function ListCard({ title, href, children }: { title: string; href: string; children: ReactNode }) {
  return (
    <Card className="flex min-w-0 flex-col gap-3">
      <div className="flex min-h-10 items-center justify-between gap-4">
        <h2 className="text-h3">{title}</h2>
        <Link
          href={href}
          className="shrink-0 text-body-s font-semibold text-primary hover:underline"
        >
          View all
          <span className="sr-only">: {title}</span>
        </Link>
      </div>
      <ul className="flex flex-col">{children}</ul>
    </Card>
  );
}

function ListRow({
  href,
  title,
  text,
  end,
}: {
  href: string | null;
  title: string;
  text: string;
  end?: ReactNode;
}) {
  return (
    <li className="flex items-center justify-between gap-3 border-t border-line py-3 last:pb-0">
      <div className="flex min-w-0 flex-col gap-0.5 wrap-break-word">
        <p className="text-body-s font-semibold">
          {href ? (
            <Link href={href} className="hover:text-primary hover:underline">
              {title}
            </Link>
          ) : (
            title
          )}
        </p>
        <p className="text-note text-caption">{text}</p>
      </div>
      {end}
    </li>
  );
}

function OverviewSkeleton() {
  return (
    <>
      <Summary />
      <div className="grid gap-5 md:grid-cols-2">
        <ChartCardSkeleton />
        <ChartCardSkeleton />
        <ChartCardSkeleton />
        <ChartCardSkeleton />
      </div>
    </>
  );
}
