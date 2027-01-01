import type { Metadata } from 'next';
import { CreditCard } from 'lucide-react';
import { AdminPage } from '@/components/admin/admin-page';
import { LoadError } from '@/components/admin/load-error';
import { Badge, Card } from '@/components/ui/display';
import { EmptyState } from '@/components/ui/states';
import { orUndefined } from '@/lib/admin/queries';
import { formatMoney } from '@/lib/billing/billing';
import { listPlans } from '@/lib/billing/queries';
import type { Plan } from '@/lib/billing/types';
import { formatShortDate } from '@/lib/format';
import { NewPlan, PlanActions } from './plan-actions';

export const metadata: Metadata = { title: 'Premium plans' };

export default async function PlansPage() {
  const plans = await orUndefined(listPlans());
  return (
    <AdminPage
      title="Premium plans"
      description="What students can buy on the Premium page. Plans are billed monthly."
      action={<NewPlan />}
    >
      {!plans ? (
        <LoadError what="plans" />
      ) : plans.length === 0 ? (
        <EmptyState icon={CreditCard} title="No plans yet">
          Add a plan so students can get Premium.
        </EmptyState>
      ) : (
        <ul className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {plans.map((plan) => (
            <li key={plan.id}>
              <PlanCard plan={plan} />
            </li>
          ))}
        </ul>
      )}
    </AdminPage>
  );
}

function PlanCard({ plan }: { plan: Plan }) {
  return (
    <Card className="flex h-full flex-col gap-4">
      <div className="flex items-start justify-between gap-4">
        <h2 className="min-w-0 text-h3 wrap-break-word">{plan.name}</h2>
        <Badge tone={plan.isActive ? 'success' : 'neutral'} dot>
          {plan.isActive ? 'On sale' : 'Hidden'}
        </Badge>
      </div>
      <p>
        <span className="text-h2">{formatMoney(plan.price, plan.currency)}</span>
        <span className="text-caption"> per month</span>
      </p>
      <p className="flex-1 text-body-s wrap-break-word text-ink-2">
        {plan.description || <span className="text-caption">No description</span>}
      </p>
      <p className="text-note text-caption">Added {formatShortDate(plan.createdAt)}</p>
      <PlanActions plan={plan} />
    </Card>
  );
}
