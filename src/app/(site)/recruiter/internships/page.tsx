import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';
import { Ban, Briefcase, Plus, Users } from 'lucide-react';
import { AdminPage } from '@/components/admin/admin-page';
import { LoadError } from '@/components/admin/load-error';
import { InternshipList } from '@/components/internships/manage/internship-list';
import { InternshipToolbar } from '@/components/internships/manage/toolbar';
import { buttonStyles } from '@/components/ui/button';
import { Stat } from '@/components/ui/display';
import { EmptyState, ListSkeleton } from '@/components/ui/states';
import { orUndefined } from '@/lib/admin/queries';
import { manageFilters, manageQuery, type ManageFilters } from '@/lib/internships/manage';
import { listMyInternships } from '@/lib/internships/manage-queries';

export const metadata: Metadata = { title: 'My internships' };

const DONE = {
  posted: { title: 'Internship published', text: 'Students can find it and apply now.' },
  saved: { title: 'Changes saved', text: 'Students see the new details right away.' },
};

const postButton = (
  <Link href="/recruiter/internships/new" className={buttonStyles()}>
    Post internship
    <Plus aria-hidden />
  </Link>
);

export default async function MyInternshipsPage({
  searchParams,
}: PageProps<'/recruiter/internships'>) {
  const params = await searchParams;
  const filters = manageFilters.parse(params);
  const done = params.done === 'posted' || params.done === 'saved' ? DONE[params.done] : undefined;

  return (
    <AdminPage
      title="My internships"
      description="Post, edit and close your internships."
      action={postButton}
      initialNotice={done}
    >
      <Suspense key={manageQuery(filters)} fallback={<ListSkeleton />}>
        <MyInternships filters={filters} />
      </Suspense>
    </AdminPage>
  );
}

async function MyInternships({ filters }: { filters: ManageFilters }) {
  const result = await orUndefined(listMyInternships(filters));
  if (!result) return <LoadError what="your internships" />;
  const { items, meta } = result;

  return (
    <>
      <div className="grid grid-cols-3 gap-3 lg:gap-5">
        <Stat icon={Briefcase} label="Open" value={meta.summary.open} />
        <Stat icon={Ban} label="Closed" value={meta.summary.closed} />
        <Stat icon={Users} label="Applicants" value={meta.summary.applicants} />
      </div>
      {meta.summary.all > 0 && <InternshipToolbar {...filters} />}
      <InternshipList
        items={items}
        meta={meta}
        filters={filters}
        pathname="/recruiter/internships"
        canEdit
        empty={
          <EmptyState icon={Briefcase} title="You have not posted yet" action={postButton}>
            Post your first internship. It takes about five minutes.
          </EmptyState>
        }
      />
    </>
  );
}
