import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { Suspense } from 'react';
import { Ban, Briefcase, GraduationCap, Users } from 'lucide-react';
import type { z } from 'zod';
import { AdminPage } from '@/components/admin/admin-page';
import { LoadError } from '@/components/admin/load-error';
import { buttonStyles } from '@/components/ui/button';
import { Badge, Card, Stat } from '@/components/ui/display';
import { Person } from '@/components/ui/person';
import { EmptyState, ListSkeleton } from '@/components/ui/states';
import { Pagination, Table, Td, Th } from '@/components/ui/table';
import { PAGE_SIZE, queryString, userFilters } from '@/lib/admin/filters';
import { countUsers, listUsers, orUndefined } from '@/lib/admin/queries';
import { requireRole } from '@/lib/auth/session';
import { roleNames, type User } from '@/lib/auth/types';
import { formatShortDate } from '@/lib/format';
import { UserActions } from './user-actions';
import { UserToolbar } from './user-toolbar';

export const metadata: Metadata = { title: 'Users' };

export default async function UsersPage({ searchParams }: PageProps<'/admin/users'>) {
  const filters = userFilters.parse(await searchParams);
  return (
    <AdminPage
      title="Users"
      description="Search accounts, change roles, and suspend or reactivate access."
    >
      <Suspense fallback={<UserStats />}>
        <LoadedUserStats />
      </Suspense>
      <UserToolbar role={filters.role} status={filters.status} />
      <Suspense key={queryString(filters)} fallback={<ListSkeleton rows={PAGE_SIZE} />}>
        <UserList filters={filters} />
      </Suspense>
    </AdminPage>
  );
}

async function LoadedUserStats() {
  const counts = await orUndefined(
    Promise.all([
      countUsers({}),
      countUsers({ role: 'STUDENT' }),
      countUsers({ role: 'RECRUITER' }),
      countUsers({ status: 'SUSPENDED' }),
    ]),
  );
  return <UserStats counts={counts} />;
}

function UserStats({ counts = [] }: { counts?: number[] }) {
  const [total = '–', students = '–', recruiters = '–', suspended = '–'] = counts;
  return (
    <div className="grid grid-cols-2 gap-3 lg:gap-5 xl:grid-cols-4">
      <Stat icon={Users} label="Total users" value={total} />
      <Stat icon={GraduationCap} label="Students" value={students} />
      <Stat icon={Briefcase} label="Recruiters" value={recruiters} />
      <Stat icon={Ban} label="Suspended" value={suspended} />
    </div>
  );
}

const roleTones = { STUDENT: 'neutral', RECRUITER: 'info', ADMIN: 'primary' } as const;

function StatusBadge({ user }: { user: User }) {
  const active = user.status === 'ACTIVE';
  return (
    <Badge tone={active ? 'success' : 'danger'} dot>
      {active ? 'Active' : 'Suspended'}
    </Badge>
  );
}

async function UserList({ filters }: { filters: z.infer<typeof userFilters> }) {
  const [me, result] = await Promise.all([
    requireRole('ADMIN'),
    orUndefined(listUsers({ ...filters, limit: PAGE_SIZE })),
  ]);
  if (!result) return <LoadError what="users" />;

  const { items, meta } = result;
  if (meta.total === 0) {
    return (
      <EmptyState
        title="No users found"
        action={
          <Link href="/admin/users" className={buttonStyles({ variant: 'secondary', size: 'm' })}>
            Clear filters
          </Link>
        }
      >
        Try another name or email, or clear the filters.
      </EmptyState>
    );
  }
  // The last row of the last page was deleted, or the page number was typed by hand.
  if (items.length === 0) {
    redirect(`/admin/users?${queryString({ ...filters, page: meta.totalPages })}`);
  }

  const { q, role, status } = filters;
  const pagination = (
    <Pagination
      meta={meta}
      pathname="/admin/users"
      query={Object.fromEntries(Object.entries({ q, role, status }).filter(([, value]) => value))}
      noun="users"
    />
  );

  return (
    <>
      <div className="hidden md:block">
        <Table footer={pagination}>
          <thead>
            <tr>
              <Th>User</Th>
              <Th>Role</Th>
              <Th>Status</Th>
              <Th>Email</Th>
              <Th>Joined</Th>
              <Th pinned className="text-right">
                Actions
              </Th>
            </tr>
          </thead>
          <tbody>
            {items.map((user) => (
              <tr key={user.id}>
                <Td className="min-w-70">
                  <Person name={user.fullName} you={user.id === me.id} email={user.email} />
                </Td>
                <Td>
                  <Badge tone={roleTones[user.role]}>{roleNames[user.role]}</Badge>
                </Td>
                <Td>
                  <StatusBadge user={user} />
                </Td>
                <Td>
                  <Badge tone={user.emailVerified ? 'primary' : 'neutral'}>
                    {user.emailVerified ? 'Verified' : 'Not verified'}
                  </Badge>
                </Td>
                <Td className="whitespace-nowrap">{formatShortDate(user.createdAt)}</Td>
                <Td pinned>{user.id !== me.id && <UserActions user={user} />}</Td>
              </tr>
            ))}
          </tbody>
        </Table>
      </div>

      <ul className="flex flex-col gap-5 md:hidden">
        {items.map((user) => (
          <li key={user.id}>
            <Card className="flex flex-col gap-4">
              <Person
                name={user.fullName}
                you={user.id === me.id}
                email={user.email}
                end={<StatusBadge user={user} />}
              />
              <p className="text-note text-ink-2">
                {roleNames[user.role]} · {user.emailVerified ? 'Verified' : 'Not verified'} · Joined{' '}
                {formatShortDate(user.createdAt)}
              </p>
              {user.id !== me.id && <UserActions user={user} card />}
            </Card>
          </li>
        ))}
      </ul>
      <div className="md:hidden">{pagination}</div>
    </>
  );
}
