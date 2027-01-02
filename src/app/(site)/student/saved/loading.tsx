import { PageHeading } from '@/components/ui/display';
import { ListSkeleton } from '@/components/ui/states';
import { savedHeading } from './heading';

export default function Loading() {
  return (
    <>
      <PageHeading {...savedHeading} />
      <ListSkeleton rows={4} />
    </>
  );
}
