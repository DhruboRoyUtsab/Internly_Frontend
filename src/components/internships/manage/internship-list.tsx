import Link from 'next/link';
import { redirect } from 'next/navigation';
import { buttonStyles } from '@/components/ui/button';
import { Badge, Card } from '@/components/ui/display';
import { EmptyState } from '@/components/ui/states';
import { Pagination, Table, Td, Th } from '@/components/ui/table';
import { cn } from '@/lib/cn';
import { formatShortDate } from '@/lib/format';
import { placeOf, workModeNames } from '@/lib/internships/format';
import {
  activeFilters,
  isOpen,
  type InternshipListMeta,
  type ListedInternship,
  type ManageFilters,
} from '@/lib/internships/manage';
import { RowActions } from './row-actions';

function Audience({ item }: { item: ListedInternship }) {
  const premium = item.visibility === 'PREMIUM_EXCLUSIVE';
  return (
    <Badge tone={premium ? 'warning' : 'neutral'}>{premium ? 'Premium only' : 'Everyone'}</Badge>
  );
}

function Status({ item }: { item: ListedInternship }) {
  const open = isOpen(item);
  return (
    <Badge tone={open ? 'success' : 'neutral'} dot>
      {open ? 'Open' : 'Closed'}
    </Badge>
  );
}

/** The API hides a closed internship, so its details page would say it cannot be found. */
function Title({
  item,
  canEdit,
  className,
}: {
  item: ListedInternship;
  canEdit: boolean;
  className: string;
}) {
  const hidden = item.status === 'INACTIVE';
  if (hidden && !canEdit) return <span className={className}>{item.title}</span>;
  const href = hidden ? `/recruiter/internships/${item.id}/edit` : `/internships/${item.id}`;
  return (
    <Link href={href} className={cn(className, 'hover:underline')}>
      {item.title}
    </Link>
  );
}

/** "Novatech Ltd · Dhaka · Hybrid" */
function subtitleOf(item: ListedInternship) {
  const parts = [item.companyName, placeOf(item)];
  if (item.location) parts.push(workModeNames[item.workMode]);
  return parts.join(' · ');
}

/** Table on wide screens, cards on narrow ones. Shared by the recruiter and admin pages. */
export function InternshipList({
  items,
  meta,
  filters,
  pathname,
  canEdit = false,
  empty,
}: {
  items: ListedInternship[];
  meta: InternshipListMeta;
  filters: ManageFilters;
  pathname: '/recruiter/internships' | '/admin/internships';
  canEdit?: boolean;
  /** Shown when there is nothing at all, as opposed to nothing matching the filters. */
  empty: React.ReactNode;
}) {
  const query = activeFilters(filters);
  if (meta.total === 0) {
    if (meta.summary.all === 0) return empty;
    return (
      <EmptyState
        title="No internships match"
        action={
          <Link href={pathname} className={buttonStyles({ variant: 'secondary', size: 'm' })}>
            Clear filters
          </Link>
        }
      >
        Try another search, or clear the filters.
      </EmptyState>
    );
  }
  // The last row of the last page was deleted, or the page number was typed by hand.
  if (items.length === 0) {
    redirect(`${pathname}?${new URLSearchParams({ ...query, page: String(meta.totalPages) })}`);
  }

  // The admin pages have a sidebar, so the table needs a wider screen there.
  const wide = canEdit
    ? { table: 'hidden lg:block', cards: 'lg:hidden' }
    : { table: 'hidden xl:block', cards: 'xl:hidden' };

  const pagination = (
    <Pagination meta={meta} pathname={pathname} query={query} noun="internships" />
  );
  const actions = (item: ListedInternship, card = false) => (
    <RowActions
      id={item.id}
      title={item.title}
      subtitle={subtitleOf(item)}
      applicants={item.applicantCount}
      canEdit={canEdit}
      card={card}
    />
  );

  return (
    <>
      <div className={wide.table}>
        <Table footer={pagination}>
          <thead>
            <tr>
              <Th>Internship</Th>
              <Th>Deadline</Th>
              <Th>Openings</Th>
              <Th>Visible to</Th>
              <Th>Status</Th>
              <Th className="text-right">Actions</Th>
            </tr>
          </thead>
          <tbody>
            {items.map((item) => (
              <tr key={item.id}>
                <Td className="min-w-64">
                  <Title item={item} canEdit={canEdit} className="font-semibold text-ink" />
                  <p className="text-note text-caption">{subtitleOf(item)}</p>
                </Td>
                <Td className="whitespace-nowrap">{formatShortDate(item.deadline)}</Td>
                <Td>{item.openings}</Td>
                <Td>
                  <Audience item={item} />
                </Td>
                <Td>
                  <Status item={item} />
                </Td>
                <Td>{actions(item)}</Td>
              </tr>
            ))}
          </tbody>
        </Table>
      </div>

      <ul className={cn('flex flex-col gap-4', wide.cards)}>
        {items.map((item) => (
          <li key={item.id}>
            <Card className="flex flex-col gap-4">
              <div>
                <Title item={item} canEdit={canEdit} className="font-semibold text-ink" />
                <p className="text-note text-caption">{subtitleOf(item)}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Status item={item} />
                <Audience item={item} />
              </div>
              <p className="text-note text-ink-2">
                Apply by {formatShortDate(item.deadline)} · {item.openings} opening
                {item.openings === 1 ? '' : 's'}
                {canEdit &&
                  ` · ${item.applicantCount} applicant${item.applicantCount === 1 ? '' : 's'}`}
              </p>
              {actions(item, true)}
            </Card>
          </li>
        ))}
      </ul>
      <div className={wide.cards}>{pagination}</div>
    </>
  );
}
