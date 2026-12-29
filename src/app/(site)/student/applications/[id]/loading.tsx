import { Columns } from '@/components/applications/columns';
import { Breadcrumb } from '@/components/ui/breadcrumb';
import { PageHeading } from '@/components/ui/display';
import { CardSkeleton } from '@/components/ui/states';

export default function Loading() {
  return (
    <>
      <PageHeading
        title="Application details"
        description="Loading your application."
        breadcrumb={
          <Breadcrumb
            links={[{ label: 'Applications', href: '/student/applications' }]}
            current="Application details"
          />
        }
      />
      <Columns side={<CardSkeleton />}>
        <CardSkeleton />
        <CardSkeleton />
        <CardSkeleton />
      </Columns>
    </>
  );
}
