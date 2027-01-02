import type {
  AuditLog,
  Decimal,
  MySubscription,
  Payment,
  PaymentStatus,
  Subscription,
  SubscriptionStatus,
} from './types';

/** "$4.99" */
export function formatMoney(amount: Decimal, currency: string): string {
  const value = Number(amount);
  try {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency }).format(value);
  } catch {
    // Not a currency code.
    return `${value.toFixed(2)} ${currency}`;
  }
}

/** "$4.99 + BDT 500.00": amounts in different currencies cannot be added up. */
export function formatAmounts(amounts: { amount: number; currency: string }[]): string {
  // A currency without money only matters when there is nothing else to show.
  const shown = amounts.filter(({ amount }) => amount !== 0);
  if (shown.length === 0) return formatMoney(0, amounts[0]?.currency ?? 'USD');
  return shown.map(({ amount, currency }) => formatMoney(amount, currency)).join(' + ');
}

export type SubscriptionState = 'none' | 'active' | 'ending' | 'pastDue' | 'ended';

export function subscriptionState({
  entitlement,
  subscription,
}: MySubscription): SubscriptionState {
  if (!subscription || subscription.status === 'INCOMPLETE') return 'none';
  if (entitlement.isPremium) return subscription.cancelAtPeriodEnd ? 'ending' : 'active';
  return subscription.status === 'PAST_DUE' ? 'pastDue' : 'ended';
}

/** Stripe charges a renewal a little late. Same as premium-period.ts in the back end. */
const RENEWAL_GRACE_MS = 24 * 60 * 60 * 1000;

/** True when the API still says ACTIVE even though the paid period has already passed. */
export function isExpiredActive(
  {
    status,
    currentPeriodEnd,
    cancelAtPeriodEnd,
    stripeSubscriptionId,
  }: Pick<Subscription, 'status' | 'currentPeriodEnd'> &
    Partial<Pick<Subscription, 'cancelAtPeriodEnd' | 'stripeSubscriptionId'>>,
  now = Date.now(),
): boolean {
  if (status !== 'ACTIVE' || !currentPeriodEnd) return false;
  const renews =
    !cancelAtPeriodEnd && stripeSubscriptionId && !stripeSubscriptionId.startsWith('sub_demo_');
  return Date.parse(currentPeriodEnd) + (renews ? RENEWAL_GRACE_MS : 0) <= now;
}

/** What can still be refunded. */
export function refundable({ status, amount, refundedAmount }: Payment): number {
  if (status !== 'SUCCEEDED' && status !== 'PARTIALLY_REFUNDED') return 0;
  return Math.round((Number(amount) - Number(refundedAmount)) * 100) / 100;
}

/** Demo payments carry a made-up receipt address that leads nowhere. */
export function receiptLink({ receiptUrl, paymentMethod }: Payment): string | null {
  if (!receiptUrl?.startsWith('https://') || paymentMethod.includes('demo')) return null;
  return receiptUrl;
}

/** Without a Stripe key the API answers with a made-up session, and nothing was paid yet. */
export const isDemoCheckout = (sessionId: string) => sessionId.startsWith('cs_test_mock_');

/** "PAYMENT_REFUNDED" as "Payment refunded" */
export function actionName(action: string): string {
  const words = action.toLowerCase().replaceAll('_', ' ');
  return words.charAt(0).toUpperCase() + words.slice(1);
}

/** The API stores the email for most admin actions, and only the id for the rest. */
export function actorName({
  actorEmail,
  actorRole,
  actorId,
}: Pick<AuditLog, 'actorEmail' | 'actorRole' | 'actorId'>): string {
  if (actorEmail) return actorEmail;
  if (!actorRole) return actorId ?? 'Unknown';
  const role = actionName(actorRole);
  return actorId && actorRole !== 'SYSTEM' ? `${role} ${actorId.slice(0, 8)}` : role;
}

export function auditValue(value: unknown): string {
  if (value === null || value === undefined || value === '') return 'None';
  if (typeof value === 'boolean') return value ? 'Yes' : 'No';
  return typeof value === 'object' ? JSON.stringify(value) : String(value);
}

export const paymentBadges = {
  PENDING: { tone: 'warning', label: 'Pending' },
  SUCCEEDED: { tone: 'success', label: 'Paid' },
  FAILED: { tone: 'danger', label: 'Failed' },
  REFUNDED: { tone: 'neutral', label: 'Refunded' },
  PARTIALLY_REFUNDED: { tone: 'info', label: 'Partly refunded' },
} as const satisfies Record<PaymentStatus, object>;

export const subscriptionBadges = {
  INCOMPLETE: { tone: 'neutral', label: 'Incomplete' },
  ACTIVE: { tone: 'success', label: 'Active' },
  PAST_DUE: { tone: 'danger', label: 'Payment failed' },
  CANCELED: { tone: 'neutral', label: 'Cancelled' },
  EXPIRED: { tone: 'neutral', label: 'Expired' },
} as const satisfies Record<SubscriptionStatus, object>;
