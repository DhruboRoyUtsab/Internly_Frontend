import type { Metadata } from 'next';
import { connection } from 'next/server';
import { InternshipForm } from '@/components/internships/manage/internship-form';
import { Breadcrumb } from '@/components/ui/breadcrumb';
import { PageHeading } from '@/components/ui/display';
import { todayInDhaka } from '@/lib/internships/dates';

export const metadata: Metadata = { title: 'Post an internship' };

export default async function PostInternshipPage() {
  await connection();
  return (
    <>
      <PageHeading
        compact
        title="Post an internship"
        description="Students see it as soon as you publish."
        breadcrumb={
          <Breadcrumb
            links={[{ label: 'My internships', href: '/recruiter/internships' }]}
            current="Post internship"
          />
        }
      />
      <InternshipForm today={todayInDhaka()} />
    </>
  );
}
