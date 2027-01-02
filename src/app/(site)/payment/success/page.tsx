import type { Metadata } from 'next';
import Link from 'next/link';
import { CircleCheck, Sparkles } from 'lucide-react';
import { PaymentResult } from '@/components/billing/result';
import { buttonStyles } from '@/components/ui/button';
import { requireRole } from '@/lib/auth/session';
import { getMySubscription } from '@/lib/billing/queries';
import { formatDate } from '@/lib/format';
import { WaitForPayment } from './wait-for-payment';

export const metadata: Metadata = { title: 'Payment' };

// The address alone proves nothing, so the page shows what the API knows. Stripe tells the
// API about a payment separately, which can take a few seconds longer than the redirect.
export default async function PaymentSuccessPage() {
  await requireRole('STUDENT');
  const { entitlement, subscription } = await getMySubscription();
  if (!entitlement.isPremium) return <WaitForPayment />;

  return (
    <PaymentResult
      icon={CircleCheck}
      tone="success"
      title="You have Premium"
      action={
        <>
          <Link href="/student/recommendations" className={buttonStyles()}>
            See my recommendations
            <Sparkles aria-hidden />
          </Link>
          <Link href="/student/subscription" className={buttonStyles({ variant: 'secondary' })}>
            View my subscription
          </Link>
        </>
      }
    >
      {subscription?.currentPeriodEnd
        ? `Your payment went through. Premium is active until ${formatDate(subscription.currentPeriodEnd)}, then it renews unless you cancel.`
        : 'Your payment went through and Premium is active.'}
    </PaymentResult>
  );
}
