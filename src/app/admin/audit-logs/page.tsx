import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { Suspense } from 'react';
import { FileText } from 'lucide-react';
import type { z } from 'zod';
import { AdminPage } from '@/components/admin/admin-page';
import { LoadError } from '@/components/admin/load-error';
import { buttonStyles } from '@/components/ui/button';
import { Card } from '@/components/ui/display';
import { EmptyState, ListSkeleton } from '@/components/ui/states';
import { Pagination, Table, Td, Th } from '@/components/ui/table';
import { PAGE_SIZE, auditEntities, auditFilters, queryString } from '@/lib/admin/filters';
import { orUndefined } from '@/lib/admin/queries';
import { actionName, actorName } from '@/lib/billing/billing';
import { listAuditLogs } from '@/lib/billing/queries';
import { formatDateTime } from '@/lib/format';
import { AuditDetails } from './audit-details';
import { AuditToolbar } from './audit-toolbar';

export const metadata: Metadata = { title: 'Audit log' };

export default async function AuditLogsPage({ searchParams }: PageProps<'/admin/audit-logs'>) {
  const filters = auditFilters.parse(await searchParams);
  return (
    <AdminPage title="Audit log" description="Who changed what, and when. Newest first.">
      <AuditToolbar entity={filters.entity} />
      <Suspense key={queryString(filters)} fallback={<ListSkeleton rows={PAGE_SIZE} />}>
        <AuditList filters={filters} />
      </Suspense>
    </AdminPage>
  );
}

const entityName = (name: string) => auditEntities[name as keyof typeof auditEntities] ?? name;

async function AuditList({ filters }: { filters: z.infer<typeof auditFilters> }) {
  const { q, entity, page } = filters;
  const result = await orUndefined(
    listAuditLogs({
      // Stored as PAYMENT_REFUNDED, shown as "Payment refunded".
      action: q.replace(/\s+/g, '_'),
      entityName: entity,
      page,
      limit: PAGE_SIZE,
    }),
  );
  if (!result) return <LoadError what="the audit log" />;

  const { items, meta } = result;
  if (meta.total === 0) {
    const filtered = q || entity;
    return (
      <EmptyState
        icon={FileText}
        title={filtered ? 'Nothing found' : 'Nothing logged yet'}
        action={
          filtered && (
            <Link
              href="/admin/audit-logs"
              className={buttonStyles({ variant: 'secondary', size: 'm' })}
            >
              Clear filters
            </Link>
          )
        }
      >
        {filtered
          ? 'Try another action, or clear the filters.'
          : 'Payments, subscriptions and admin actions appear here.'}
      </EmptyState>
    );
  }
  if (items.length === 0) {
    redirect(`/admin/audit-logs?${queryString({ ...filters, page: meta.totalPages })}`);
  }

  const pagination = (
    <Pagination
      meta={meta}
      pathname="/admin/audit-logs"
      query={Object.fromEntries(Object.entries({ q, entity }).filter(([, value]) => value))}
      noun="entries"
    />
  );

  return (
    <>
      <div className="hidden md:block">
        <Table footer={pagination}>
          <thead>
            <tr>
              <Th>Action</Th>
              <Th>Area</Th>
              <Th>By</Th>
              <Th>Time</Th>
              <Th pinned className="text-right">
                Details
              </Th>
            </tr>
          </thead>
          <tbody>
            {items.map((log) => (
              <tr key={log.id}>
                <Td className="font-semibold text-ink">{actionName(log.action)}</Td>
                <Td>{entityName(log.entityName)}</Td>
                <Td className="max-w-60 wrap-break-word">{actorName(log)}</Td>
                <Td className="whitespace-nowrap">{formatDateTime(log.createdAt)}</Td>
                <Td pinned className="text-right">
                  <AuditDetails log={log} />
                </Td>
              </tr>
            ))}
          </tbody>
        </Table>
      </div>

      <ul className="flex flex-col gap-5 md:hidden">
        {items.map((log) => (
          <li key={log.id}>
            <Card className="flex flex-col gap-4">
              <div className="flex flex-col gap-1">
                <h2 className="text-body-s font-semibold">{actionName(log.action)}</h2>
                <p className="text-note wrap-break-word text-caption">
                  {actorName(log)} · {formatDateTime(log.createdAt)}
                </p>
              </div>
              <AuditDetails log={log} card />
            </Card>
          </li>
        ))}
      </ul>
      <div className="md:hidden">{pagination}</div>
    </>
  );
}
