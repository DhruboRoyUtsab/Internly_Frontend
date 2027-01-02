import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { Suspense } from 'react';
import { ArrowRight, Briefcase } from 'lucide-react';
import type { z } from 'zod';
import { LoadError } from '@/components/admin/load-error';
import { StatusBadge } from '@/components/applications/status-badge';
import { buttonStyles } from '@/components/ui/button';
import { Card, PageHeading } from '@/components/ui/display';
import { FilterTabs } from '@/components/ui/filter-tabs';
import { EmptyState, ListSkeleton } from '@/components/ui/states';
import { SuccessAlert } from '@/components/ui/success-alert';
import { Pagination, Table, Td, Th } from '@/components/ui/table';
import { PAGE_SIZE, queryString } from '@/lib/admin/filters';
import { orUndefined } from '@/lib/admin/queries';
import { getApplication, listMyApplications } from '@/lib/applications/queries';
import { applicationBadges, applicationFilters, statusTabs } from '@/lib/applications/status';
import type { Application } from '@/lib/applications/types';
import { formatShortDate } from '@/lib/format';
import { applicationsHeading } from './heading';

export const metadata: Metadata = { title: applicationsHeading.title };

const PATH = '/student/applications';

export default async function ApplicationsPage({
  searchParams,
}: PageProps<'/student/applications'>) {
  const query = await searchParams;
  const filters = applicationFilters.parse(query);
  return (
    <>
      <PageHeading {...applicationsHeading} />
      {typeof query.sent === 'string' && (
        <Suspense>
          <Sent id={query.sent} />
        </Suspense>
      )}
      <FilterTabs
        label="Status"
        pathname={PATH}
        param="status"
        value={filters.status}
        options={statusTabs}
      />
      <Suspense key={queryString(filters)} fallback={<ListSkeleton />}>
        <ApplicationList filters={filters} />
      </Suspense>
    </>
  );
}

/** The apply form sends the student here with the new application's id. */
async function Sent({ id }: { id: string }) {
  const result = await orUndefined(getApplication(id));
  if (!result) return null;
  return (
    <SuccessAlert title="Application sent">
      {result.application.internship?.companyName ?? 'The recruiter'} has your letter and profile.
      You can follow each step here.
    </SuccessAlert>
  );
}

const titleOf = ({ internship }: Application) => internship?.title ?? 'Removed internship';

async function ApplicationList({ filters }: { filters: z.infer<typeof applicationFilters> }) {
  const { status, page } = filters;
  const result = await orUndefined(listMyApplications({ status, page, limit: PAGE_SIZE }));
  if (!result) return <LoadError what="your applications" />;

  const { items, meta } = result;
  if (meta.total === 0) return <NoApplications status={status} />;
  // The page number was typed by hand, or the list got shorter.
  if (items.length === 0) {
    redirect(`${PATH}?${queryString({ status, page: meta.totalPages })}`);
  }

  const pagination = (
    <Pagination
      meta={meta}
      pathname={PATH}
      query={status ? { status } : {}}
      noun={meta.total === 1 ? 'application' : 'applications'}
    />
  );

  return (
    <>
      <div className="hidden md:block">
        <Table footer={pagination}>
          <thead>
            <tr>
              <Th className="w-full">Internship</Th>
              <Th>Applied on</Th>
              <Th>Status</Th>
              <Th className="text-right">Actions</Th>
            </tr>
          </thead>
          <tbody>
            {items.map((application) => (
              <tr key={application.id}>
                <Td>
                  <Title application={application} />
                </Td>
                <Td className="pr-8 whitespace-nowrap">{formatShortDate(application.appliedAt)}</Td>
                <Td className="pr-8">
                  <StatusBadge status={application.status} />
                </Td>
                <Td>
                  <ViewLink application={application} />
                </Td>
              </tr>
            ))}
          </tbody>
        </Table>
      </div>

      <ul className="flex flex-col gap-4 md:hidden">
        {items.map((application) => (
          <li key={application.id}>
            <Card className="flex flex-col gap-3">
              <div className="flex items-start justify-between gap-3">
                <Title application={application} />
                <StatusBadge status={application.status} />
              </div>
              <p className="text-body-s text-ink-2">
                Applied {formatShortDate(application.appliedAt)}
              </p>
              <ViewLink application={application} wide />
            </Card>
          </li>
        ))}
      </ul>
      <div className="md:hidden">{pagination}</div>
    </>
  );
}

function Title({ application }: { application: Application }) {
  return (
    <div className="min-w-0 wrap-break-word">
      <p className="text-body-s font-semibold text-ink">{titleOf(application)}</p>
      <p className="text-note text-caption">{application.internship?.companyName}</p>
    </div>
  );
}

function ViewLink({
  application,
  wide = false,
}: {
  application: Application;
  /** Fills the card on small screens. */
  wide?: boolean;
}) {
  // The API has no details for these.
  if (!application.internship) return null;
  return (
    <Link
      href={`${PATH}/${application.id}`}
      className={buttonStyles({ variant: 'secondary', size: 'm', className: wide ? 'w-full' : '' })}
    >
      View
      <span className="sr-only">{titleOf(application)}</span>
    </Link>
  );
}

function NoApplications({ status }: { status: z.infer<typeof applicationFilters>['status'] }) {
  if (status) {
    const label = applicationBadges[status].label.toLowerCase();
    return (
      <EmptyState
        title={status === 'UNDER_REVIEW' ? `No applications ${label}` : `No ${label} applications`}
        action={
          <Link href={PATH} className={buttonStyles({ variant: 'secondary', size: 'm' })}>
            Show all
          </Link>
        }
      >
        Choose another status to see the rest.
      </EmptyState>
    );
  }
  return (
    <EmptyState
      icon={Briefcase}
      title="No applications yet"
      action={
        <Link href="/internships" className={buttonStyles()}>
          Browse internships
          <ArrowRight aria-hidden />
        </Link>
      }
    >
      When you apply, you can follow each step here.
    </EmptyState>
  );
}
