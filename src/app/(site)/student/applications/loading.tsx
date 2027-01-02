import { PageHeading } from '@/components/ui/display';
import { ListSkeleton } from '@/components/ui/states';
import { applicationsHeading } from './heading';

export default function Loading() {
  return (
    <>
      <PageHeading {...applicationsHeading} />
      <ListSkeleton />
    </>
  );
}
