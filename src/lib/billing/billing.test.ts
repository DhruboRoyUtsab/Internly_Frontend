import { describe, expect, it } from 'vitest';
import { auditFilters, paymentFilters, subscriptionFilters } from '@/lib/admin/filters';
import { planSchema } from '@/lib/validation/plan';
import { refundSchema } from '@/lib/validation/refund';
import {
  actionName,
  actorName,
  auditValue,
  formatAmounts,
  formatMoney,
  isDemoCheckout,
  isExpiredActive,
  receiptLink,
  refundable,
  subscriptionState,
} from './billing';
import type { MySubscription, Payment, Subscription } from './types';

it('formats money from the decimals the API sends as text', () => {
  expect(formatMoney('4.99', 'USD')).toBe('$4.99');
  expect(formatMoney(1200, 'usd')).toBe('$1,200.00');
  // An admin can type any code; a page must not crash on it.
  expect(formatMoney('5', 'nonsense')).toBe('5.00 nonsense');
});

it('keeps currencies apart in totals', () => {
  const usd = { amount: 9.98, currency: 'USD' };
  expect(formatAmounts([])).toBe('$0.00');
  expect(formatAmounts([usd, { amount: 0, currency: 'EUR' }])).toBe('$9.98');
  expect(formatAmounts([usd, { amount: 5, currency: 'EUR' }])).toBe('$9.98 + €5.00');
  expect(formatAmounts([{ amount: 0, currency: 'EUR' }])).toBe('€0.00');
});

describe('subscriptionState', () => {
  const mine = (isPremium: boolean, subscription: Partial<Subscription> | null) =>
    ({ entitlement: { isPremium }, subscription }) as MySubscription;

  it('tells the states apart', () => {
    expect(subscriptionState(mine(false, null))).toBe('none');
    expect(subscriptionState(mine(true, { status: 'ACTIVE' }))).toBe('active');
    expect(subscriptionState(mine(true, { status: 'ACTIVE', cancelAtPeriodEnd: true }))).toBe(
      'ending',
    );
    expect(subscriptionState(mine(false, { status: 'PAST_DUE' }))).toBe('pastDue');
    expect(subscriptionState(mine(false, { status: 'CANCELED' }))).toBe('ended');
    expect(subscriptionState(mine(false, { status: 'INCOMPLETE' }))).toBe('none');
  });

  it('does not call a subscription active once its period is over', () => {
    expect(subscriptionState(mine(false, { status: 'ACTIVE' }))).toBe('ended');
  });
});

describe('isExpiredActive', () => {
  const now = Date.parse('2026-12-20T00:00:00Z');

  it('flags ACTIVE subscriptions whose paid period has passed', () => {
    expect(
      isExpiredActive({ status: 'ACTIVE', currentPeriodEnd: '2026-12-13T00:00:00Z' }, now),
    ).toBe(true);
    expect(
      isExpiredActive({ status: 'ACTIVE', currentPeriodEnd: '2026-12-25T00:00:00Z' }, now),
    ).toBe(false);
    expect(isExpiredActive({ status: 'ACTIVE', currentPeriodEnd: null }, now)).toBe(false);
    const renewing = { status: 'ACTIVE', stripeSubscriptionId: 'sub_1' } as const;
    expect(isExpiredActive({ ...renewing, currentPeriodEnd: '2026-12-19T23:00:00Z' }, now)).toBe(
      false,
    );
    expect(isExpiredActive({ ...renewing, currentPeriodEnd: '2026-12-18T23:00:00Z' }, now)).toBe(
      true,
    );
    expect(
      isExpiredActive({ status: 'CANCELED', currentPeriodEnd: '2026-12-13T00:00:00Z' }, now),
    ).toBe(false);
  });
});

describe('refundable', () => {
  const payment = (values: Partial<Payment>) =>
    ({ amount: '4.99', refundedAmount: '0.00', status: 'SUCCEEDED', ...values }) as Payment;

  it('is what is left, in whole cents', () => {
    expect(refundable(payment({}))).toBe(4.99);
    expect(refundable(payment({ status: 'PARTIALLY_REFUNDED', refundedAmount: '1.10' }))).toBe(
      3.89,
    );
  });

  it('is nothing for payments that did not go through or went back', () => {
    for (const status of ['FAILED', 'PENDING', 'REFUNDED'] as const) {
      expect(refundable(payment({ status }))).toBe(0);
    }
  });
});

it('links only to real receipts', () => {
  const link = (receiptUrl: string | null, paymentMethod = 'card') =>
    receiptLink({ receiptUrl, paymentMethod } as Payment);
  expect(link('https://invoice.stripe.com/i/1')).toBe('https://invoice.stripe.com/i/1');
  expect(link('https://internly.test/receipts/1', 'card (demo simulation)')).toBeNull();
  expect(link('javascript:alert(1)')).toBeNull();
  expect(link(null)).toBeNull();
});

it('recognises the checkout of demo mode', () => {
  expect(isDemoCheckout('cs_test_mock_1798552001071')).toBe(true);
  expect(isDemoCheckout('cs_test_a1B2')).toBe(false);
});

it('writes audit entries in words', () => {
  expect(actionName('ADMIN_FORCE_CANCEL_SUBSCRIPTION')).toBe('Admin force cancel subscription');
  expect(actorName({ actorEmail: 'a@x.test', actorRole: 'ADMIN', actorId: '1' })).toBe('a@x.test');
  expect(actorName({ actorEmail: null, actorRole: 'STUDENT', actorId: 'c8b417c8-7b96' })).toBe(
    'Student c8b417c8',
  );
  // Renewals come from Stripe; the id is the student's.
  expect(actorName({ actorEmail: null, actorRole: 'SYSTEM', actorId: 'c8b417c8' })).toBe('System');
  expect(actorName({ actorEmail: null, actorRole: null, actorId: null })).toBe('Unknown');
  expect(auditValue(null)).toBe('None');
  expect(auditValue(true)).toBe('Yes');
  expect(auditValue({ a: 1 })).toBe('{"a":1}');
});

describe('filters', () => {
  it('ignores values the API would refuse', () => {
    expect(paymentFilters.parse({ status: 'PAID', page: '0' })).toEqual({ status: '', page: 1 });
    expect(subscriptionFilters.parse({ status: 'ACTIVE', page: '2' })).toEqual({
      status: 'ACTIVE',
      page: 2,
    });
    expect(auditFilters.parse({ entity: 'Cat' })).toEqual({ q: '', entity: '', page: 1 });
  });
});

describe('planSchema', () => {
  const plan = { name: 'Premium', description: '', price: '4.99', currency: 'usd' };
  const fields = (values: object) =>
    planSchema.safeParse({ ...plan, ...values }).error?.issues.map((issue) => issue.path[0]);

  it('sends a number and an upper-case currency', () => {
    expect(planSchema.parse(plan)).toEqual({ ...plan, price: 4.99, currency: 'USD' });
  });

  it('refuses what the API or Stripe would refuse', () => {
    expect(fields({ name: ' ' })).toEqual(['name']);
    expect(fields({ name: 'a'.repeat(101) })).toEqual(['name']);
    for (const price of ['', '0', '-1', '1.999', 'free', '1e3', '100000000']) {
      expect(fields({ price })).toEqual(['price']);
    }
    expect(fields({ currency: 'dollar' })).toEqual(['currency']);
  });
});

describe('refundSchema', () => {
  const ok = (amount: string, left = 3.89) =>
    refundSchema(left).safeParse({ amount, reason: '' }).success;

  it('allows up to what is left', () => {
    expect(ok('3.89')).toBe(true);
    expect(ok('0.01')).toBe(true);
    for (const amount of ['3.90', '0', '', '1.234', 'all']) expect(ok(amount)).toBe(false);
  });
});
