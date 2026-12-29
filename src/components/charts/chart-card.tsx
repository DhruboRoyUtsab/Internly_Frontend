import type { ReactNode } from 'react';
import { Card } from '@/components/ui/display';
import { Skeleton } from '@/components/ui/states';

/** Title, a line that says what is counted, and the chart. */
export function ChartCard({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <Card className="flex min-w-0 flex-col gap-5">
      <div className="flex flex-col gap-1">
        <h2 className="text-h3">{title}</h2>
        <p className="text-body-s text-caption">{description}</p>
      </div>
      {children}
    </Card>
  );
}

const bars = ['h-[34%]', 'h-[58%]', 'h-[45%]', 'h-[80%]', 'h-[63%]', 'h-full'];

/** Fallback for <Suspense> around one dashboard card. */
export function ChartCardSkeleton() {
  return (
    <Card role="status" className="flex flex-col gap-5">
      <span className="sr-only">Loading</span>
      <div className="flex flex-col gap-2">
        <Skeleton className="h-5 w-44 max-w-full" />
        <Skeleton className="h-4 w-28" />
      </div>
      <div aria-hidden className="flex h-60 items-end justify-around">
        {bars.map((height) => (
          <Skeleton key={height} className={`w-6 ${height}`} />
        ))}
      </div>
    </Card>
  );
}
