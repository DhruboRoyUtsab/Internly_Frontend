import { ErrorPage, NoAccess } from '@/components/layout/error-page';

export default function Forbidden() {
  return (
    <ErrorPage>
      <NoAccess />
    </ErrorPage>
  );
}
