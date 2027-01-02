import { PersonalPage } from '@/components/layout/personal-page';
import { CardSkeleton } from '@/components/ui/states';
import { alertsHeading } from './heading';

export default function Loading() {
  return (
    <PersonalPage {...alertsHeading} role="STUDENT">
      <CardSkeleton />
      <CardSkeleton />
    </PersonalPage>
  );
}
