import { PersonalPage } from '@/components/layout/personal-page';
import { CardSkeleton } from '@/components/ui/states';
import { editHeading } from './heading';

export default function Loading() {
  return (
    <PersonalPage {...editHeading} role="STUDENT">
      <CardSkeleton />
      <CardSkeleton />
      <CardSkeleton />
    </PersonalPage>
  );
}
