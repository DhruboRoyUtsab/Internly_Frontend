import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { Suspense } from 'react';
import { CircleCheck, GraduationCap, Pencil } from 'lucide-react';
import type { z } from 'zod';
import { AdminPage } from '@/components/admin/admin-page';
import { LoadError } from '@/components/admin/load-error';
import { SearchBox } from '@/components/admin/search-box';
import { buttonStyles } from '@/components/ui/button';
import { Card, Stat } from '@/components/ui/display';
import { Person } from '@/components/ui/person';
import { EmptyState, ListSkeleton } from '@/components/ui/states';
import { Pagination, Table, Td, Th } from '@/components/ui/table';
import {
  PAGE_SIZE,
  paginate,
  profileFilters,
  queryString,
  searchProfiles,
} from '@/lib/admin/filters';
import { listProfiles, orUndefined } from '@/lib/admin/queries';
import { hasDetails } from '@/lib/student/profile';
import type { ProfileWithUser } from '@/lib/student/types';
import { ProfileActions } from './profile-actions';

export const metadata: Metadata = { title: 'Student profiles' };

export default async function StudentProfilesPage({
  searchParams,
}: PageProps<'/admin/student-profiles'>) {
  const filters = profileFilters.parse(await searchParams);
  return (
    <AdminPage title="Student profiles" description="Every profile on Internly. Newest first.">
      <Suspense fallback={<ProfileStats />}>
        <LoadedProfileStats />
      </Suspense>
      <div className="flex">
        <SearchBox placeholder="Search by name, email or institution" />
      </div>
      <Suspense key={queryString(filters)} fallback={<ListSkeleton rows={PAGE_SIZE} />}>
        <ProfileList filters={filters} />
      </Suspense>
    </AdminPage>
  );
}

async function LoadedProfileStats() {
  return <ProfileStats profiles={await orUndefined(listProfiles())} />;
}

function ProfileStats({ profiles }: { profiles?: ProfileWithUser[] }) {
  const filled = profiles?.filter(hasDetails).length;
  return (
    <div className="grid gap-3 sm:grid-cols-3 lg:gap-5">
      <Stat icon={GraduationCap} label="Total profiles" value={profiles?.length ?? '–'} />
      <Stat icon={CircleCheck} label="With university details" value={filled ?? '–'} />
      <Stat
        icon={Pencil}
        label="Not filled in yet"
        value={profiles && filled !== undefined ? profiles.length - filled : '–'}
      />
    </div>
  );
}

async function ProfileList({ filters: { q, page } }: { filters: z.infer<typeof profileFilters> }) {
  const profiles = await orUndefined(listProfiles());
  if (!profiles) return <LoadError what="profiles" />;

  const { items, meta } = paginate(q ? searchProfiles(profiles, q) : profiles, page);
  if (meta.total === 0) {
    return (
      <EmptyState
        title={q ? 'No profiles found' : 'No profiles yet'}
        action={
          q && (
            <Link
              href="/admin/student-profiles"
              className={buttonStyles({ variant: 'secondary', size: 'm' })}
            >
              Clear search
            </Link>
          )
        }
      >
        {q ? 'Try another name, email or institution.' : 'Each student gets one at sign-up.'}
      </EmptyState>
    );
  }
  if (items.length === 0) {
    redirect(`/admin/student-profiles?${queryString({ q, page: meta.totalPages })}`);
  }

  const rows = items.map((profile) => ({
    profile,
    name: profile.user?.fullName ?? 'Hidden account',
    email: profile.user?.email,
  }));
  const pagination = (
    <Pagination
      meta={meta}
      pathname="/admin/student-profiles"
      query={q ? { q } : {}}
      noun="profiles"
    />
  );
  const none = <span className="text-caption">Not added</span>;

  return (
    <>
      <div className="hidden md:block">
        <Table footer={pagination}>
          <thead>
            <tr>
              <Th>Student</Th>
              <Th>Institution</Th>
              <Th>Degree program</Th>
              <Th>Graduation</Th>
              <Th pinned className="text-right">
                Actions
              </Th>
            </tr>
          </thead>
          <tbody>
            {rows.map(({ profile, name, email }) => (
              <tr key={profile.id}>
                <Td className="min-w-70">
                  <Person name={name} email={email} />
                </Td>
                <Td className="min-w-40 wrap-anywhere">{profile.institution || none}</Td>
                <Td className="min-w-40 wrap-anywhere">{profile.degreeProgram || none}</Td>
                <Td className="whitespace-nowrap">{profile.graduationYear || none}</Td>
                <Td pinned>
                  <ProfileActions profile={profile} />
                </Td>
              </tr>
            ))}
          </tbody>
        </Table>
      </div>

      <ul className="flex flex-col gap-5 md:hidden">
        {rows.map(({ profile, name, email }) => (
          <li key={profile.id}>
            <Card className="flex flex-col gap-4">
              <Person name={name} email={email} />
              <p className="text-note wrap-anywhere text-ink-2">
                {[profile.institution, profile.degreeProgram, profile.graduationYear]
                  .filter(Boolean)
                  .join(' · ') || 'No university details yet'}
              </p>
              <ProfileActions profile={profile} card />
            </Card>
          </li>
        ))}
      </ul>
      <div className="md:hidden">{pagination}</div>
    </>
  );
}
