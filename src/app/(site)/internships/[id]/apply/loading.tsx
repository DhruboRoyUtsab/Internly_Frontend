import { Columns } from '@/components/applications/columns';
import { PageHeading } from '@/components/ui/display';
import { CardSkeleton } from '@/components/ui/states';
import { applyHeading } from './heading';

export default function Loading() {
  return (
    <>
      <PageHeading {...applyHeading} />
      <Columns side={<CardSkeleton />}>
        <CardSkeleton />
        <CardSkeleton />
        <CardSkeleton />
      </Columns>
    </>
  );
}
