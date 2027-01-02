import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { Suspense } from 'react';
import { CircleAlert, CircleCheck, Clock, FileText, Link as LinkIcon } from 'lucide-react';
import type { z } from 'zod';
import { AdminPage } from '@/components/admin/admin-page';
import { LoadError } from '@/components/admin/load-error';
import { buttonStyles } from '@/components/ui/button';
import { Badge, Card, Stat } from '@/components/ui/display';
import { FilterTabs } from '@/components/ui/filter-tabs';
import { Person } from '@/components/ui/person';
import { EmptyState, ListSkeleton } from '@/components/ui/states';
import { Pagination, Table, Td, Th } from '@/components/ui/table';
import { paginate, queryString, requestFilters } from '@/lib/admin/filters';
import { listProfiles, listVerifications, orUndefined } from '@/lib/admin/queries';
import { formatShortDate } from '@/lib/format';
import type { VerificationWithUser } from '@/lib/student/types';
import { documentLink, statusBadges, submittedAt } from '@/lib/student/verification';
import { VerificationActions } from './verification-actions';

export const metadata: Metadata = { title: 'Verification requests' };

const tabs = [
  { value: '', label: 'All' },
  { value: 'PENDING', label: 'Pending' },
  { value: 'APPROVED', label: 'Approved' },
  { value: 'REJECTED', label: 'Rejected' },
];

export default async function VerificationsPage({
  searchParams,
}: PageProps<'/admin/verifications'>) {
  const filters = requestFilters.parse(await searchParams);
  return (
    <AdminPage
      title="Verification requests"
      description="Open each document and decide whether the student is real. Newest first."
    >
      <Suspense fallback={<RequestStats />}>
        <LoadedRequestStats />
      </Suspense>
      <FilterTabs
        label="Status"
        pathname="/admin/verifications"
        param="status"
        value={filters.status}
        options={tabs}
      />
      <Suspense key={queryString(filters)} fallback={<ListSkeleton rows={7} />}>
        <RequestList filters={filters} />
      </Suspense>
    </AdminPage>
  );
}

async function LoadedRequestStats() {
  return <RequestStats requests={await orUndefined(listVerifications())} />;
}

function RequestStats({ requests }: { requests?: VerificationWithUser[] }) {
  const count = (status: string) =>
    requests?.filter((request) => request.status === status).length ?? '–';
  return (
    <div className="grid grid-cols-2 gap-3 lg:gap-5 xl:grid-cols-4">
      <Stat icon={FileText} label="Total requests" value={requests?.length ?? '–'} />
      <Stat icon={Clock} label="Waiting for review" value={count('PENDING')} />
      <Stat icon={CircleCheck} label="Approved" value={count('APPROVED')} />
      <Stat icon={CircleAlert} label="Rejected" value={count('REJECTED')} />
    </div>
  );
}

function StatusBadge({ request }: { request: VerificationWithUser }) {
  const { tone, label } = statusBadges[request.status];
  return (
    <Badge tone={tone} dot>
      {label}
    </Badge>
  );
}

async function RequestList({ filters }: { filters: z.infer<typeof requestFilters> }) {
  const [requests, profiles] = await Promise.all([
    orUndefined(listVerifications()),
    // Only adds the university to the review. The list works without it.
    orUndefined(listProfiles()),
  ]);
  if (!requests) return <LoadError what="requests" />;

  const { status } = filters;
  const { items, meta } = paginate(
    status ? requests.filter((request) => request.status === status) : requests,
    filters.page,
  );
  if (meta.total === 0) {
    return (
      <EmptyState
        icon={FileText}
        title={
          status ? `No ${statusBadges[status].label.toLowerCase()} requests` : 'No requests yet'
        }
        action={
          <Link
            href="/admin/verifications"
            className={buttonStyles({ variant: 'secondary', size: 'm' })}
          >
            {status ? 'Show all' : 'Refresh'}
          </Link>
        }
      >
        New student documents appear here for review.
      </EmptyState>
    );
  }
  if (items.length === 0) {
    redirect(`/admin/verifications?${queryString({ status, page: meta.totalPages })}`);
  }

  const profileOf = new Map(profiles?.map((profile) => [profile.userId, profile]));
  const rows = items.map((request) => ({
    request,
    name: request.user?.fullName ?? 'Hidden account',
    email: request.user?.email,
    actions: (card: boolean) => (
      <VerificationActions
        request={request}
        institution={profileOf.get(request.userId)?.institution}
        degreeProgram={profileOf.get(request.userId)?.degreeProgram}
        card={card}
      />
    ),
  }));
  const pagination = (
    <Pagination
      meta={meta}
      pathname="/admin/verifications"
      query={status ? { status } : {}}
      noun="requests"
    />
  );

  return (
    <>
      <div className="hidden md:block">
        <Table footer={meta.totalPages > 1 && pagination}>
          <thead>
            <tr>
              <Th>Student</Th>
              <Th>Document</Th>
              <Th>Submitted</Th>
              <Th>Status</Th>
              <Th pinned className="text-right">
                Actions
              </Th>
            </tr>
          </thead>
          <tbody>
            {rows.map(({ request, name, email, actions }) => (
              <tr key={request.id}>
                <Td className="min-w-70">
                  <Person name={name} email={email} />
                </Td>
                <Td>
                  <DocumentCell request={request} />
                </Td>
                <Td className="whitespace-nowrap">{formatShortDate(submittedAt(request))}</Td>
                <Td>
                  <StatusBadge request={request} />
                </Td>
                <Td pinned>{actions(false)}</Td>
              </tr>
            ))}
          </tbody>
        </Table>
      </div>

      <ul className="flex flex-col gap-5 md:hidden">
        {rows.map(({ request, name, email, actions }) => (
          <li key={request.id}>
            <Card className="flex flex-col gap-4">
              <Person name={name} email={email} end={<StatusBadge request={request} />} />
              <p className="text-note wrap-break-word text-ink-2">
                {documentLink(request).name} · Sent {formatShortDate(submittedAt(request))}
              </p>
              {actions(true)}
            </Card>
          </li>
        ))}
      </ul>
      {meta.totalPages > 1 && <div className="md:hidden">{pagination}</div>}
    </>
  );
}

function DocumentCell({ request }: { request: VerificationWithUser }) {
  const { name, href } = documentLink(request);
  if (!href) return name;
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      title={name}
      className="flex max-w-60 items-center gap-2 font-medium text-primary hover:underline"
    >
      <LinkIcon aria-hidden className="size-4 shrink-0" />
      <span className="truncate">{name}</span>
      <span className="sr-only">(opens in a new tab)</span>
    </a>
  );
}
