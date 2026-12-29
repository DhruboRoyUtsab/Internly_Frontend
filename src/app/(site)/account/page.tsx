import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { AccountSettings } from '@/components/account/account-settings';
import { PersonalPage } from '@/components/layout/personal-page';
import { requireUser } from '@/lib/auth/session';
import { accountHeading } from './heading';

export const metadata: Metadata = { title: accountHeading.title };

export default async function AccountPage() {
  const user = await requireUser();
  // Admins have the same page inside their own layout.
  if (user.role === 'ADMIN') redirect('/admin/account');
  return (
    <PersonalPage {...accountHeading} role={user.role}>
      <AccountSettings user={user} />
    </PersonalPage>
  );
}
