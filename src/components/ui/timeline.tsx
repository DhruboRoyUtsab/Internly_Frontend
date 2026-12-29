import type { ReactNode } from 'react';
import { Check, Circle, Clock, X } from 'lucide-react';
import { cn } from '@/lib/cn';

const states = {
  done: { Icon: Check, dot: 'bg-success-tint text-success', word: 'Done' },
  current: { Icon: Clock, dot: 'bg-warning-tint text-warning', word: 'Current step' },
  rejected: { Icon: X, dot: 'bg-danger-tint text-danger', word: 'Rejected' },
  upcoming: { Icon: Circle, dot: 'bg-page text-caption', word: 'Not started' },
};

export interface TimelineStep {
  state: keyof typeof states;
  title: string;
  text: ReactNode;
}

/** Vertical list of steps, e.g. a request's progress or an application's history. */
export function Timeline({ steps }: { steps: TimelineStep[] }) {
  return (
    <ol className="flex flex-col">
      {steps.map(({ state, title, text }, index) => {
        const { Icon, dot, word } = states[state];
        const last = index === steps.length - 1;
        return (
          <li key={title} className="flex gap-4">
            <span aria-hidden className="flex shrink-0 flex-col items-center gap-1">
              <span className={cn('grid size-8 place-items-center rounded-full', dot)}>
                <Icon className="size-4" />
              </span>
              {!last && <span className="w-0.5 flex-1 bg-line" />}
            </span>
            <div className={cn('flex min-w-0 flex-col gap-1 pt-1 text-body-s', !last && 'pb-6')}>
              <p
                className={cn('font-semibold', state === 'upcoming' ? 'text-caption' : 'text-ink')}
              >
                {title}
                <span className="sr-only"> ({word})</span>
              </p>
              <div className="wrap-break-word text-caption">{text}</div>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
