import type { Metadata } from 'next';
import { AccountSettings } from '@/components/account/account-settings';
import { PersonalPage } from '@/components/layout/personal-page';
import { requireUser } from '@/lib/auth/session';
import { accountHeading } from './heading';

export const metadata: Metadata = { title: accountHeading.title };

export default async function AccountPage() {
  const user = await requireUser();
  return (
    <PersonalPage {...accountHeading} role={user.role}>
      <AccountSettings user={user} />
    </PersonalPage>
  );
}
