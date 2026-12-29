import { PersonalPage } from '@/components/layout/personal-page';
import { CardSkeleton } from '@/components/ui/states';
import { verificationHeading } from './heading';

export default function Loading() {
  return (
    <PersonalPage {...verificationHeading} role="STUDENT">
      <CardSkeleton />
      <CardSkeleton />
    </PersonalPage>
  );
}
