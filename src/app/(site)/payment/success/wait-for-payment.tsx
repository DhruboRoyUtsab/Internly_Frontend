'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Clock } from 'lucide-react';
import { PaymentResult } from '@/components/billing/result';
import { Button, buttonStyles } from '@/components/ui/button';

const EVERY_MS = 2000;
const TRIES = 10;

/** Asks the server again until the payment arrives; then the page itself changes. */
export function WaitForPayment() {
  const router = useRouter();
  const [tries, setTries] = useState(0);
  const waiting = tries < TRIES;

  useEffect(() => {
    if (!waiting) return;
    const timer = setTimeout(() => {
      router.refresh();
      setTries((count) => count + 1);
    }, EVERY_MS);
    return () => clearTimeout(timer);
  }, [router, tries, waiting]);

  return (
    <PaymentResult
      icon={Clock}
      tone="warning"
      title={waiting ? 'Confirming your payment' : 'We have not received a payment yet'}
      action={
        <>
          <Button loading={waiting} onClick={() => setTries(0)}>
            Check again
          </Button>
          <Link href="/student/subscription" className={buttonStyles({ variant: 'secondary' })}>
            View my subscription
          </Link>
        </>
      }
    >
      <p role="status">
        {waiting
          ? 'This usually takes a few seconds.'
          : 'If you just paid, wait a minute and check again before you pay a second time.'}
      </p>
    </PaymentResult>
  );
}
