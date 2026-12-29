import type { Metadata } from 'next';
import Link from 'next/link';
import { Clock } from 'lucide-react';
import { ErrorMessage, ErrorPage } from '@/components/layout/error-page';
import { buttonStyles } from '@/components/ui/button';

export const metadata: Metadata = { title: 'Session ended', robots: { index: false } };

/** The proxy and requireUser() send people here whose session is over. */
export default async function SessionEndedPage({ searchParams }: PageProps<'/session-ended'>) {
  const { next } = await searchParams;
  // The sign-in form checks `next` before it goes there.
  const login = typeof next === 'string' ? `/login?next=${encodeURIComponent(next)}` : '/login';

  return (
    <ErrorPage>
      <ErrorMessage
        code={401}
        icon={Clock}
        tone="info"
        title="Your session has ended"
        action={
          <Link href={login} className={buttonStyles()}>
            Sign in again
          </Link>
        }
      >
        We signed you out to keep your account safe. Sign in to carry on.
      </ErrorMessage>
    </ErrorPage>
  );
}
