import { CardSkeleton, Skeleton } from '@/components/ui/states';

export default function Loading() {
  return (
    <>
      <Skeleton className="h-5 w-56 max-w-full" />
      <CardSkeleton />
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <CardSkeleton />
        <CardSkeleton />
      </div>
    </>
  );
}
