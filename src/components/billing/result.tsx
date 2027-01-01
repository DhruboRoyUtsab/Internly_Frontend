import type { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/cn';

const tones = {
  success: 'bg-success-tint text-success',
  warning: 'bg-warning-tint text-warning',
  neutral: 'bg-primary-tint text-primary',
};

/** Full-page message after a checkout. */
export function PaymentResult({
  icon: Icon,
  tone,
  title,
  children,
  action,
}: {
  icon: LucideIcon;
  tone: keyof typeof tones;
  title: string;
  children: ReactNode;
  action: ReactNode;
}) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-5 py-10 text-center">
      <span className={cn('grid size-18 place-items-center rounded-lg', tones[tone])}>
        <Icon aria-hidden className="size-8" />
      </span>
      <h1 className="text-h1 sm:text-display">{title}</h1>
      <div className="max-w-[520px] text-body-l text-caption">{children}</div>
      <div className="flex flex-wrap justify-center gap-3">{action}</div>
    </div>
  );
}
