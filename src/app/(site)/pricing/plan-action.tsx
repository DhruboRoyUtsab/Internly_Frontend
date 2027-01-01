'use client';

import { useState, useTransition } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowRight } from 'lucide-react';
import { FormAlert } from '@/components/auth/form-parts';
import { useSession } from '@/components/session-provider';
import { Button, buttonStyles } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/states';
import { useApi } from '@/hooks/use-api';
import { api } from '@/lib/api/client';
import { ApiError } from '@/lib/api/envelope';
import { isDemoCheckout, subscriptionState } from '@/lib/billing/billing';
import type { MySubscription } from '@/lib/billing/types';

/** The page is static, so what the visitor can do is found out in the browser. */
export function PlanAction({ planId }: { planId: string }) {
  const { user, loading } = useSession();
  if (loading) return <Skeleton className="h-12 w-full" />;
  if (!user) {
    return (
      <Link href="/login?next=/pricing" className={buttonStyles({ className: 'w-full' })}>
        Sign in to get Premium
        <ArrowRight aria-hidden />
      </Link>
    );
  }
  if (user.role !== 'STUDENT') {
    return <p className="text-body-s text-caption">Premium is for student accounts.</p>;
  }
  return <Subscribe planId={planId} />;
}

function Subscribe({ planId }: { planId: string }) {
  const router = useRouter();
  const mine = useApi<MySubscription>('/subscriptions/my-subscription');
  const [pending, start] = useTransition();
  const [error, setError] = useState<string>();

  if (mine.loading) return <Skeleton className="h-12 w-full" />;
  if (!mine.data) {
    return (
      <Button variant="secondary" className="w-full" onClick={mine.retry}>
        Could not check your plan. Try again
      </Button>
    );
  }
  // A second checkout next to a running subscription would charge the student twice.
  if (!['none', 'ended'].includes(subscriptionState(mine.data))) {
    return (
      <Link
        href="/student/subscription"
        className={buttonStyles({ variant: 'secondary', className: 'w-full' })}
      >
        Manage my subscription
      </Link>
    );
  }

  const subscribe = () =>
    start(async () => {
      setError(undefined);
      try {
        const body = { planId };
        const { sessionId, url } = await api<{ sessionId: string; url: string }>(
          '/payments/checkout-session',
          { method: 'POST', body },
        );
        if (!isDemoCheckout(sessionId)) {
          window.location.assign(url);
          return;
        }
        await api('/payments/demo-pay', { method: 'POST', body });
        router.push('/payment/success');
      } catch (reason) {
        setError(
          reason instanceof ApiError
            ? reason.message
            : 'The server cannot be reached. Please try again.',
        );
      }
    });

  return (
    <div className="flex flex-col gap-3">
      <Button className="w-full" loading={pending} onClick={subscribe}>
        Get Premium
        {!pending && <ArrowRight aria-hidden />}
      </Button>
      <FormAlert message={error} />
    </div>
  );
}
