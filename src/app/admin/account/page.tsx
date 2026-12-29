import type { Metadata } from 'next';
import { AccountSettings } from '@/components/account/account-settings';
import { PageHeading } from '@/components/ui/display';
import { requireRole } from '@/lib/auth/session';

export const metadata: Metadata = { title: 'My account' };

export default async function AdminAccountPage() {
  const user = await requireRole('ADMIN');
  return (
    <>
      <PageHeading compact title="My account" description="Your sign-in details and password." />
      <AccountSettings user={user} />
    </>
  );
}
