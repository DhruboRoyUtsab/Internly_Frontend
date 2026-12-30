import { Skeleton } from '@/components/ui/states';

export function CardGridSkeleton() {
  return (
    <div role="status" className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
      <span className="sr-only">Loading</span>
      {Array.from({ length: 6 }, (_, index) => (
        <div
          key={index}
          className="flex flex-col gap-4 rounded-lg border border-line bg-surface p-5"
        >
          <div className="flex gap-4">
            <Skeleton className="size-12" />
            <div className="flex flex-1 flex-col gap-2">
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-3.5 w-1/2" />
            </div>
          </div>
          <Skeleton className="h-6 w-40 rounded-full" />
          <Skeleton className="h-9" />
        </div>
      ))}
    </div>
  );
}
