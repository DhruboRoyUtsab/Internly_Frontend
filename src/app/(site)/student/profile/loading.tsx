import { PersonalPage } from '@/components/layout/personal-page';
import { CardSkeleton } from '@/components/ui/states';
import { profileHeading } from './heading';

export default function Loading() {
  return (
    <PersonalPage {...profileHeading} role="STUDENT">
      <CardSkeleton banner />
      <CardSkeleton />
      <CardSkeleton />
    </PersonalPage>
  );
}
