import { PersonalPage } from '@/components/layout/personal-page';
import { CardSkeleton } from '@/components/ui/states';
import { subscriptionHeading } from './heading';

export default function Loading() {
  return (
    <PersonalPage {...subscriptionHeading} role="STUDENT">
      <CardSkeleton />
      <CardSkeleton />
    </PersonalPage>
  );
}
