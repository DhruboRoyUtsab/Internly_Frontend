import { PersonalPage } from '@/components/layout/personal-page';
import { CardSkeleton } from '@/components/ui/states';
import { accountHeading } from './heading';

export default function Loading() {
  return (
    <PersonalPage {...accountHeading}>
      <CardSkeleton />
      <CardSkeleton />
    </PersonalPage>
  );
}
