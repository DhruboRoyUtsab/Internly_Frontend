import { Band } from '@/components/layout/band';
import { Skeleton } from '@/components/ui/states';
import { CardGridSkeleton } from './skeletons';

export default function Loading() {
  return (
    <>
      <Band className="-mt-8 flex flex-col gap-6 py-10 text-surface before:bg-primary lg:-mt-10 lg:py-12">
        <div className="flex flex-col gap-2">
          <h1 className="text-display">Browse internships</h1>
          <Skeleton className="h-6.5 w-72 max-w-full opacity-30" />
        </div>
        <Skeleton className="h-12 opacity-30" />
      </Band>
      <CardGridSkeleton />
    </>
  );
}
