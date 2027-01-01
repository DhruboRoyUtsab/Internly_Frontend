import type { Metadata } from 'next';
import Link from 'next/link';
import { CreditCard } from 'lucide-react';
import { PaymentResult } from '@/components/billing/result';
import { buttonStyles } from '@/components/ui/button';

export const metadata: Metadata = { title: 'Payment cancelled' };

export default function PaymentCancelPage() {
  return (
    <PaymentResult
      icon={CreditCard}
      tone="neutral"
      title="You left the checkout"
      action={
        <>
          <Link href="/pricing" className={buttonStyles()}>
            Back to Premium
          </Link>
          <Link href="/internships" className={buttonStyles({ variant: 'secondary' })}>
            Browse internships
          </Link>
        </>
      }
    >
      No payment was taken. You can come back whenever you like.
    </PaymentResult>
  );
}
