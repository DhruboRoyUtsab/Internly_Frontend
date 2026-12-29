import type { ReactNode } from 'react';

/** Main content with a narrow card beside it, or below it on small screens. */
export function Columns({ side, children }: { side: ReactNode; children: ReactNode }) {
  return (
    <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_320px] lg:gap-6">
      <div className="flex min-w-0 flex-col gap-5">{children}</div>
      {side}
    </div>
  );
}
