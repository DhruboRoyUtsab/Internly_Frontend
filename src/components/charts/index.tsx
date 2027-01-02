'use client';

import dynamic from 'next/dynamic';
import { Skeleton } from '@/components/ui/states';

// Recharts is large and measures the page, so it loads in the browser, after the rest,
// and only where a chart is shown.

export const ColumnChart = dynamic(() => import('./charts').then((charts) => charts.ColumnChart), {
  ssr: false,
  loading: () => <Skeleton className="h-52" />,
});

export const RowChart = dynamic(() => import('./charts').then((charts) => charts.RowChart), {
  ssr: false,
  loading: () => <Skeleton className="h-52" />,
});

export const TrendChart = dynamic(() => import('./charts').then((charts) => charts.TrendChart), {
  ssr: false,
  loading: () => <Skeleton className="h-61" />,
});

export const DonutChart = dynamic(() => import('./charts').then((charts) => charts.DonutChart), {
  ssr: false,
  loading: () => <Skeleton className="mx-auto h-[244px] w-[148px]" />,
});
