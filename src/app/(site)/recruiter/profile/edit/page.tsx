import type { Metadata } from 'next';
import { Breadcrumb } from '@/components/ui/breadcrumb';
import { PageHeading } from '@/components/ui/display';
import { requireRole } from '@/lib/auth/session';
import { getRecruiterProfile } from '@/lib/recruiter/queries';
import { RecruiterProfileForm } from './profile-form';

export const metadata: Metadata = { title: 'Edit profile' };

export default async function EditRecruiterProfilePage() {
  const user = await requireRole('RECRUITER');
  const profile = await getRecruiterProfile(user.id);

  return (
    <>
      <PageHeading
        compact
        title="Edit profile"
        description="Everything except your name is optional."
        breadcrumb={
          <Breadcrumb
            links={[{ label: 'My profile', href: '/recruiter/profile' }]}
            current="Edit profile"
          />
        }
      />
      <RecruiterProfileForm userId={user.id} fullName={user.fullName} profile={profile} />
    </>
  );
}
