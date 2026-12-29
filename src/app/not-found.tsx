import { ErrorPage, PageNotFound } from '@/components/layout/error-page';

export default function NotFound() {
  return (
    <ErrorPage>
      <PageNotFound />
    </ErrorPage>
  );
}
