import type { Metadata } from 'next';
import { connection } from 'next/server';
import { Check, CreditCard } from 'lucide-react';
import { LoadError } from '@/components/admin/load-error';
import { Badge, Card, PageHeading } from '@/components/ui/display';
import { EmptyState } from '@/components/ui/states';
import { publicApi } from '@/lib/api/server';
import { formatMoney } from '@/lib/billing/billing';
import type { Plan } from '@/lib/billing/types';
import { PlanAction } from './plan-action';

export const metadata: Metadata = { title: 'Premium' };

const free = [
  'Browse internships with a short preview',
  'Apply to internships once you are verified',
  'Save internships and searches, and get alerts',
];
const premium = [
  'Everything in Free',
  'Full details: description, stipend, openings and skills',
  'Apply to Premium-only internships',
  'Recommendations that match your skills',
  'See how many students applied and what they have in common',
];

/** Undefined when the API cannot answer. */
async function getPlans(): Promise<Plan[] | undefined> {
  // Not while building: the API is often down then, and the page would be saved without plans.
  await connection();
  try {
    return await publicApi<Plan[]>('/subscription-plans', { next: { revalidate: 60 } });
  } catch (error) {
    console.error('Could not load the plans', error);
    return undefined;
  }
}

export default async function PricingPage() {
  const plans = await getPlans();
  return (
    <>
      <PageHeading
        title="Find the right internship faster"
        description="Start for free. Get Premium when you want the full picture."
      />
      {!plans ? (
        <LoadError what="the plans" />
      ) : plans.length === 0 ? (
        <EmptyState icon={CreditCard} title="Premium is not available right now">
          You can keep using Internly for free.
        </EmptyState>
      ) : (
        <div className="grid items-start gap-6 md:grid-cols-2 lg:grid-cols-3">
          <Card className="flex flex-col gap-5">
            <PlanHeader name="Free" description="For looking around and applying." price="$0" />
            <Features items={free} />
          </Card>
          {plans.map((plan) => (
            <Card key={plan.id} className="flex flex-col gap-5 border-primary">
              <PlanHeader
                name={plan.name}
                description={plan.description}
                price={formatMoney(plan.price, plan.currency)}
                monthly
              />
              <PlanAction planId={plan.id} />
              <Features items={premium} />
            </Card>
          ))}
        </div>
      )}
    </>
  );
}

function PlanHeader({
  name,
  description,
  price,
  monthly = false,
}: {
  name: string;
  description: string | null;
  price: string;
  monthly?: boolean;
}) {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-3">
        <h2 className="min-w-0 text-h3 wrap-break-word">{name}</h2>
        {monthly && <Badge tone="primary">Premium</Badge>}
      </div>
      <p>
        <span className="text-display">{price}</span>
        {monthly && <span className="text-caption"> per month</span>}
      </p>
      {description && <p className="text-body-s wrap-break-word text-caption">{description}</p>}
    </div>
  );
}

function Features({ items }: { items: string[] }) {
  return (
    <ul className="flex flex-col gap-3 text-body-s text-ink-2">
      {items.map((item) => (
        <li key={item} className="flex gap-3">
          <Check aria-hidden className="size-[18px] shrink-0 text-success" />
          {item}
        </li>
      ))}
    </ul>
  );
}
