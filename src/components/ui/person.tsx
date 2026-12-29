import type { ReactNode } from 'react';
import { Avatar } from './display';

/** Avatar, name and email, with an optional badge at the right. */
export function Person({
  name,
  email,
  you = false,
  size = 's',
  end,
}: {
  name: string;
  email?: string;
  /** Marks the signed-in user. */
  you?: boolean;
  size?: 's' | 'm';
  end?: ReactNode;
}) {
  return (
    <div className="flex items-center gap-3">
      <Avatar name={name} size={size} />
      <div className="min-w-0 flex-1">
        <p className="text-body-s font-semibold wrap-break-word text-ink">
          {name}
          {you && ' (you)'}
        </p>
        {email && <p className="text-note wrap-break-word text-caption">{email}</p>}
      </div>
      {end}
    </div>
  );
}
