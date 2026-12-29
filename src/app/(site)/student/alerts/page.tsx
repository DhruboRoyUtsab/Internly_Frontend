import type { Metadata } from 'next';
import Link from 'next/link';
import { Bell } from 'lucide-react';
import { LoadError } from '@/components/admin/load-error';
import { PersonalPage } from '@/components/layout/personal-page';
import { buttonStyles } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/states';
import { orUndefined } from '@/lib/admin/queries';
import { requireRole } from '@/lib/auth/session';
import { getAlertPreferences } from '@/lib/saved/queries';
import { AlertsForm } from './alerts-form';
import { alertsHeading } from './heading';

export const metadata: Metadata = { title: alertsHeading.title };

export default async function AlertsPage() {
  const [user, preferences] = await Promise.all([
    requireRole('STUDENT'),
    orUndefined(getAlertPreferences()),
  ]);
  return (
    <PersonalPage {...alertsHeading} role={user.role}>
      {preferences === undefined ? (
        <LoadError what="your preferences" />
      ) : preferences ? (
        <AlertsForm email={user.email} preferences={preferences} />
      ) : (
        <EmptyState
          icon={Bell}
          title="You need a profile first"
          action={
            <Link href="/student/profile" className={buttonStyles({ variant: 'secondary' })}>
              Go to my profile
            </Link>
          }
        >
          Alert preferences are part of your student profile.
        </EmptyState>
      )}
    </PersonalPage>
  );
}
