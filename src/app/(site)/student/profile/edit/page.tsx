import type { Metadata } from 'next';
import { PersonalPage } from '@/components/layout/personal-page';
import { requireRole } from '@/lib/auth/session';
import { getMyProfile } from '@/lib/student/queries';
import { ProfileForm } from './profile-form';
import { editHeading } from './heading';

export const metadata: Metadata = { title: 'Edit profile' };

export default async function EditProfilePage() {
  const user = await requireRole('STUDENT');
  const profile = await getMyProfile();
  return (
    <PersonalPage {...editHeading} role={user.role}>
      <ProfileForm profile={profile} thisYear={new Date().getFullYear()} />
    </PersonalPage>
  );
}
