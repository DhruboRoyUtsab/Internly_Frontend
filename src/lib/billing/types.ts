import type { User } from '@/lib/auth/types';

/** PostgreSQL decimals arrive as text, "4.99". Read them with Number() or formatMoney(). */
export type Decimal = string | number;

/** `GET /subscription-plans` */
export interface Plan {
  id: string;
  name: string;
  description: string | null;
  price: Decimal;
  currency: string;
  isActive: boolean;
  createdAt: string;
}

export type SubscriptionStatus = 'INCOMPLETE' | 'ACTIVE' | 'PAST_DUE' | 'CANCELED' | 'EXPIRED';

export interface Subscription {
  id: string;
  userId: string;
  plan: Plan | null;
  status: SubscriptionStatus;
  currentPeriodStart: string | null;
  currentPeriodEnd: string | null;
  cancelAtPeriodEnd: boolean;
  stripeSubscriptionId: string | null;
  canceledAt: string | null;
  endedAt: string | null;
  createdAt: string;
}

/** `GET /subscriptions/my-subscription` */
export interface MySubscription {
  entitlement: { isPremium: boolean };
  subscription: Subscription | null;
}

export type PaymentStatus = 'PENDING' | 'SUCCEEDED' | 'FAILED' | 'REFUNDED' | 'PARTIALLY_REFUNDED';

export interface Payment {
  id: string;
  userId: string;
  amount: Decimal;
  refundedAmount: Decimal;
  currency: string;
  status: PaymentStatus;
  paymentMethod: string;
  receiptUrl: string | null;
  failureReason: string | null;
  refundReason: string | null;
  createdAt: string;
}

// For admins. `user` is null once the account was hidden.
export type SubscriptionWithUser = Subscription & { user: User | null };
export type PaymentWithUser = Payment & { user: User | null };

/** `GET /admin/analytics/overview` */
export interface BillingOverview {
  /** One entry per currency; empty before the first payment. */
  revenue: { currency: string; total: number; refunded: number; monthlyRecurring: number }[];
  activeSubscribers: number;
  totalSubscribers: number;
  successfulPayments: number;
  failedPayments: number;
}

/** `GET /admin/audit-logs` */
export interface AuditLog {
  id: string;
  actorId: string | null;
  actorEmail: string | null;
  actorRole: string | null;
  action: string;
  entityName: string;
  entityId: string | null;
  oldValues: Record<string, unknown> | null;
  newValues: Record<string, unknown> | null;
  createdAt: string;
}

/** `GET /recommendations` */
export interface Recommendations {
  needsSkills: boolean;
  recommendations: Recommendation[];
}

export interface Recommendation {
  internshipId: string;
  title: string;
  companyName: string;
  location: string | null;
  workMode: 'ONSITE' | 'REMOTE' | 'HYBRID';
  deadline: string;
  matchScore: number;
  matchingSkills: string[];
  missingSkills: string[];
  explanation: string;
}
