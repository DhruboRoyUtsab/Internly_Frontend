import { Badge } from '@/components/ui/display';
import { paymentBadges, subscriptionBadges } from '@/lib/billing/billing';
import type { PaymentStatus, SubscriptionStatus } from '@/lib/billing/types';

export function PaymentBadge({ status }: { status: PaymentStatus }) {
  const { tone, label } = paymentBadges[status];
  return (
    <Badge tone={tone} dot>
      {label}
    </Badge>
  );
}

export function SubscriptionBadge({ status }: { status: SubscriptionStatus }) {
  const { tone, label } = subscriptionBadges[status];
  return (
    <Badge tone={tone} dot>
      {label}
    </Badge>
  );
}
