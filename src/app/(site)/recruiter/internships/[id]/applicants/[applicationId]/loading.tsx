import { Columns } from '@/components/applications/columns';
import { PageHeading } from '@/components/ui/display';
import { CardSkeleton } from '@/components/ui/states';

export default function Loading() {
  return (
    <>
      <PageHeading title="Review applicant" description="Loading the application." />
      <Columns wide side={<CardSkeleton />}>
        <CardSkeleton />
        <CardSkeleton />
        <CardSkeleton />
      </Columns>
    </>
  );
}
