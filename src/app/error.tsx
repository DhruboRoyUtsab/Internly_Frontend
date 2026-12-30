'use client';

import { ErrorPage } from '@/components/layout/error-page';
import { RouteError } from '@/components/route-states';

/** For pages outside the site and admin layouts, and for those layouts themselves. */
export default function RootError(props: { error: unknown; retry: () => void }) {
  return (
    <ErrorPage>
      <RouteError {...props} />
    </ErrorPage>
  );
}
