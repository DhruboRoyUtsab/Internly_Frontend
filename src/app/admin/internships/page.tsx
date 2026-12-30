import type { Metadata } from 'next';
import { Suspense } from 'react';
import { Ban, Briefcase, CircleCheck } from 'lucide-react';
import { AdminPage } from '@/components/admin/admin-page';
import { LoadError } from '@/components/admin/load-error';
import { InternshipList } from '@/components/internships/manage/internship-list';
import { InternshipToolbar } from '@/components/internships/manage/toolbar';
import { Stat } from '@/components/ui/display';
import { EmptyState, ListSkeleton } from '@/components/ui/states';
import { orUndefined } from '@/lib/admin/queries';
import { requireRole } from '@/lib/auth/session';
import { manageFilters, manageQuery, type ManageFilters } from '@/lib/internships/manage';
import { listAllInternships } from '@/lib/internships/manage-queries';

export const metadata: Metadata = { title: 'Internships' };

export default async function AdminInternshipsPage({
  searchParams,
}: PageProps<'/admin/internships'>) {
  await requireRole('ADMIN');
  const filters = manageFilters.parse(await searchParams);
  return (
    <AdminPage
      title="Internships"
      description="Every posting on Internly. Remove ones that break the rules."
    >
      <Suspense key={manageQuery(filters)} fallback={<ListSkeleton />}>
        <AllInternships filters={filters} />
      </Suspense>
    </AdminPage>
  );
}

async function AllInternships({ filters }: { filters: ManageFilters }) {
  const result = await orUndefined(listAllInternships(filters));
  if (!result) return <LoadError what="internships" />;
  const { items, meta } = result;

  return (
    <>
      <div className="grid grid-cols-3 gap-3 lg:gap-5">
        <Stat icon={Briefcase} label="All internships" value={meta.summary.all} />
        <Stat icon={CircleCheck} label="Open" value={meta.summary.open} />
        <Stat icon={Ban} label="Closed" value={meta.summary.closed} />
      </div>
      {meta.summary.all > 0 && <InternshipToolbar {...filters} />}
      <InternshipList
        items={items}
        meta={meta}
        filters={filters}
        pathname="/admin/internships"
        empty={
          <EmptyState icon={Briefcase} title="No internships yet">
            Postings appear here when recruiters publish them.
          </EmptyState>
        }
      />
    </>
  );
}
