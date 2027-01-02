import { PageHeading } from '@/components/ui/display';
import { ListSkeleton } from '@/components/ui/states';

export default function Loading() {
  return (
    <>
      <PageHeading title="Notifications" description="Loading your notifications." />
      <ListSkeleton />
    </>
  );
}
