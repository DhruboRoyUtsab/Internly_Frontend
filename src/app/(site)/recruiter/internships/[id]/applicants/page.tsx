import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { Suspense } from 'react';
import { Users } from 'lucide-react';
import type { z } from 'zod';
import { LoadError } from '@/components/admin/load-error';
import { StatusBadge } from '@/components/applications/status-badge';
import { Breadcrumb } from '@/components/ui/breadcrumb';
import { buttonStyles } from '@/components/ui/button';
import { Card, PageHeading } from '@/components/ui/display';
import { FilterTabs } from '@/components/ui/filter-tabs';
import { Person } from '@/components/ui/person';
import { EmptyState, ListSkeleton } from '@/components/ui/states';
import { SuccessAlert } from '@/components/ui/success-alert';
import { Pagination, Table, Td, Th } from '@/components/ui/table';
import { PAGE_SIZE, queryString } from '@/lib/admin/filters';
import { orUndefined } from '@/lib/admin/queries';
import { getApplication, getOwnInternship, listApplicants } from '@/lib/applications/queries';
import {
  applicantName,
  applicationBadges,
  applicationFilters,
  changeTitle,
  statusTabs,
} from '@/lib/applications/status';
import type { ReceivedApplication } from '@/lib/applications/types';
import { formatShortDate } from '@/lib/format';

export const metadata: Metadata = { title: 'Applicants' };

export default async function ApplicantsPage({
  params,
  searchParams,
}: PageProps<'/recruiter/internships/[id]/applicants'>) {
  const [{ id }, query] = await Promise.all([params, searchParams]);
  const internship = await getOwnInternship(id);
  if (!internship) notFound();

  const filters = applicationFilters.parse(query);
  const pathname = `/recruiter/internships/${id}/applicants`;
  return (
    <>
      <PageHeading
        title="Applicants"
        description={internship.title}
        breadcrumb={
          <Breadcrumb
            links={[{ label: 'My internships', href: '/recruiter/internships' }]}
            current="Applicants"
          />
        }
      />
      {typeof query.updated === 'string' && (
        <Suspense>
          <Updated id={query.updated} />
        </Suspense>
      )}
      <FilterTabs
        label="Status"
        pathname={pathname}
        param="status"
        value={filters.status}
        options={statusTabs}
      />
      <Suspense key={queryString(filters)} fallback={<ListSkeleton />}>
        <ApplicantList internshipId={id} pathname={pathname} filters={filters} />
      </Suspense>
    </>
  );
}

/** The review page sends the recruiter here with the id of the application it changed. */
async function Updated({ id }: { id: string }) {
  const result = await orUndefined(getApplication(id));
  if (!result) return null;
  const { application, history } = result;
  return (
    <SuccessAlert title={changeTitle(application.status, applicantName(application))}>
      The student can see the new status{history.at(-1)?.note && ' and your note'}.
    </SuccessAlert>
  );
}

async function ApplicantList({
  internshipId,
  pathname,
  filters: { status, page },
}: {
  internshipId: string;
  pathname: string;
  filters: z.infer<typeof applicationFilters>;
}) {
  const result = await orUndefined(
    listApplicants(internshipId, { status, page, limit: PAGE_SIZE }),
  );
  if (result === undefined) return <LoadError what="the applicants" />;
  if (!result) notFound();

  const { items, meta } = result;
  if (meta.total === 0) {
    return status ? (
      <EmptyState
        title={`No applicants with the status “${applicationBadges[status].label}”`}
        action={
          <Link href={pathname} className={buttonStyles({ variant: 'secondary', size: 'm' })}>
            Show all
          </Link>
        }
      >
        Choose another status to see the rest.
      </EmptyState>
    ) : (
      <EmptyState
        icon={Users}
        title="No applicants yet"
        action={
          <Link
            href="/recruiter/internships"
            className={buttonStyles({ variant: 'secondary', size: 'm' })}
          >
            Back to my internships
          </Link>
        }
      >
        Applications show up here as soon as students send them.
      </EmptyState>
    );
  }
  // The page number was typed by hand, or the list got shorter.
  if (items.length === 0) {
    redirect(`${pathname}?${queryString({ status, page: meta.totalPages })}`);
  }

  const pagination = (
    <Pagination
      meta={meta}
      pathname={pathname}
      query={status ? { status } : {}}
      noun={meta.total === 1 ? 'applicant' : 'applicants'}
    />
  );

  return (
    <>
      <div className="hidden md:block">
        <Table footer={pagination}>
          <thead>
            <tr>
              <Th>Student</Th>
              <Th>Institution</Th>
              <Th>Applied on</Th>
              <Th>Status</Th>
              <Th className="text-right">Actions</Th>
            </tr>
          </thead>
          <tbody>
            {items.map((application) => (
              <tr key={application.id}>
                <Td className="min-w-56">
                  <Student application={application} />
                </Td>
                <Td>{application.studentProfile?.institution ?? 'Not added'}</Td>
                <Td className="whitespace-nowrap">{formatShortDate(application.appliedAt)}</Td>
                <Td>
                  <StatusBadge status={application.status} />
                </Td>
                <Td className="text-right">
                  <ReviewLink application={application} pathname={pathname} />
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
              <Student application={application} badge />
              <p className="text-body-s wrap-break-word text-ink-2">
                {application.studentProfile?.institution &&
                  `${application.studentProfile.institution} · `}
                Applied {formatShortDate(application.appliedAt)}
              </p>
              <ReviewLink application={application} pathname={pathname} wide />
            </Card>
          </li>
        ))}
      </ul>
      <div className="md:hidden">{pagination}</div>
    </>
  );
}

function Student({
  application,
  badge = false,
}: {
  application: ReceivedApplication;
  badge?: boolean;
}) {
  return (
    <Person
      name={applicantName(application)}
      email={application.studentProfile?.user?.email}
      end={badge && <StatusBadge status={application.status} />}
    />
  );
}

function ReviewLink({
  application,
  pathname,
  wide = false,
}: {
  application: ReceivedApplication;
  pathname: string;
  /** Fills the card on small screens. */
  wide?: boolean;
}) {
  return (
    <Link
      href={`${pathname}/${application.id}`}
      className={buttonStyles({ variant: 'secondary', size: 'm', className: wide ? 'w-full' : '' })}
    >
      Review
      <span className="sr-only">{applicantName(application)}</span>
    </Link>
  );
}
