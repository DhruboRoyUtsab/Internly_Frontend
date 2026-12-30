'use client';

import Link from 'next/link';
import { useSession } from '@/components/session-provider';
import { buttonStyles } from '@/components/ui/button';

/** Only for visitors without an account. Decided in the browser: the page itself is static. */
export function RecruiterBanner() {
  const { user } = useSession();
  if (user) return null;
  return (
    <section className="flex flex-col items-start gap-6 rounded-lg bg-accent p-6 sm:flex-row sm:items-center sm:p-10">
      <div className="flex flex-1 flex-col gap-2">
        <h2 className="text-h1">Hiring interns?</h2>
        <p className="text-body-l">Post for free and hear only from verified students.</p>
      </div>
      <Link href="/register/recruiter" className={buttonStyles()}>
        Create recruiter account
      </Link>
    </section>
  );
}
