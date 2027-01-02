import 'server-only';
import { queryString } from '@/lib/admin/filters';
import type { PageMeta } from '@/lib/api/envelope';
import { serverApi, serverApiWithMeta } from '@/lib/api/server';
import type {
  AuditLog,
  BillingOverview,
  MySubscription,
  Payment,
  PaymentWithUser,
  Plan,
  SubscriptionWithUser,
} from './types';

export const getMySubscription = () => serverApi<MySubscription>('/subscriptions/my-subscription');
export const getMyPayments = () => serverApi<Payment[]>('/payments/history');

type Query = Record<string, string | number>;

/** These lists leave `totalPages` out. */
async function list<T>(path: `/${string}`, query: Query): Promise<{ items: T[]; meta: PageMeta }> {
  const { data, meta } = await serverApiWithMeta<T[], Omit<PageMeta, 'totalPages'>>(
    `${path}?${queryString(query)}`,
  );
  return {
    items: data,
    meta: { ...meta, totalPages: Math.max(1, Math.ceil(meta.total / meta.limit)) },
  };
}

// Admins only from here on.
export const listPlans = () => serverApi<Plan[]>('/subscription-plans/all');
export const getBillingOverview = () => serverApi<BillingOverview>('/admin/analytics/overview');
export const listSubscriptions = (query: Query) =>
  list<SubscriptionWithUser>('/admin/subscriptions', query);
export const listPayments = (query: Query) => list<PaymentWithUser>('/admin/payments', query);
export const listAuditLogs = (query: Query) => list<AuditLog>('/admin/audit-logs', query);
