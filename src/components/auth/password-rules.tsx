import { Circle, CircleCheck } from 'lucide-react';
import { cn } from '@/lib/cn';
import { passwordRules } from '@/lib/validation/auth';

/** Live checklist. Place it under a "new password" field. */
export function PasswordRules({ value }: { value: string }) {
  return (
    <ul aria-label="Password rules" className="grid gap-x-4 gap-y-2 text-note sm:grid-cols-2">
      {passwordRules.map(({ label, test }) => {
        const met = test(value);
        const Icon = met ? CircleCheck : Circle;
        return (
          <li
            key={label}
            className={cn('flex items-center gap-2', met ? 'text-ink-2' : 'text-caption')}
          >
            <Icon aria-hidden className={cn('size-4 shrink-0', met && 'text-success')} />
            {label}
            <span className="sr-only">{met ? '(done)' : '(not yet)'}</span>
          </li>
        );
      })}
    </ul>
  );
}
