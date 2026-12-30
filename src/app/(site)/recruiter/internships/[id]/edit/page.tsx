import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { InternshipForm } from '@/components/internships/manage/internship-form';
import { Breadcrumb } from '@/components/ui/breadcrumb';
import { PageHeading } from '@/components/ui/display';
import { todayInDhaka } from '@/lib/internships/dates';
import { getOwnInternship } from '@/lib/internships/manage-queries';

export const metadata: Metadata = { title: 'Edit internship' };

export default async function EditInternshipPage({
  params,
}: PageProps<'/recruiter/internships/[id]/edit'>) {
  const internship = await getOwnInternship((await params).id);
  if (!internship) notFound();

  return (
    <>
      <PageHeading
        compact
        title="Edit internship"
        description="Changes show to students right away."
        breadcrumb={
          <Breadcrumb
            links={[{ label: 'My internships', href: '/recruiter/internships' }]}
            current="Edit internship"
          />
        }
      />
      <InternshipForm internship={internship} today={todayInDhaka()} />
    </>
  );
}
