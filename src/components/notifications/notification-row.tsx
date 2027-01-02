'use client';

import Link from 'next/link';
import {
  Bell,
  Briefcase,
  CircleAlert,
  CircleCheck,
  Search,
  Trash2,
  User,
  type LucideIcon,
} from 'lucide-react';
import { useAction } from '@/components/action-page';
import { Button } from '@/components/ui/button';
import { notificationsChanged } from '@/hooks/use-unread-count';
import { api } from '@/lib/api/client';
import { cn } from '@/lib/cn';
import { formatDateTime } from '@/lib/format';
import {
  notificationHref,
  notificationText,
  type Notification,
} from '@/lib/notifications/notifications';

const icons: Record<string, LucideIcon> = {
  APPLICATION_SUBMITTED: CircleCheck,
  APPLICATION_STATUS_UPDATED: Briefcase,
  APPLICATION_RECEIVED: User,
  INTERNSHIP_MATCH: Search,
  INTERNSHIP_REMOVED: CircleAlert,
  VERIFICATION_APPROVED: CircleCheck,
  VERIFICATION_REJECTED: CircleAlert,
};

export function NotificationRow({ notification }: { notification: Notification }) {
  const { id, type, title, message, isRead, createdAt } = notification;
  const { run, pending } = useAction();
  const Icon = icons[type] ?? Bell;
  const href = notificationHref(notification);

  const markRead = () =>
    api(`/notifications/${id}/read`, { method: 'PATCH' }).then(notificationsChanged);

  return (
    <li className="flex gap-4 border-b border-line p-4 last:border-0 sm:px-6 sm:py-5">
      <span
        className={cn(
          'grid size-11 shrink-0 place-items-center rounded-md',
          isRead ? 'bg-page text-caption' : 'bg-primary-tint text-primary',
        )}
      >
        <Icon aria-hidden className="size-5" />
      </span>
      <div className="flex min-w-0 flex-1 flex-col items-start gap-3 sm:flex-row sm:justify-between">
        <div className="flex min-w-0 flex-col gap-1 text-body-s wrap-break-word">
          <p className="flex items-center gap-2 font-semibold text-ink">
            {/* "Application Submitted" becomes "Application submitted". */}
            {title.charAt(0) + title.slice(1).toLowerCase()}
            {!isRead && (
              <span className="size-2 shrink-0 rounded-full bg-accent">
                <span className="sr-only">Unread</span>
              </span>
            )}
          </p>
          <p className="text-ink-2">
            {href ? (
              <Link
                href={href}
                // The page opens even when marking it as read fails.
                onClick={() => !isRead && void markRead().catch(() => {})}
                className="hover:text-primary hover:underline"
              >
                {notificationText(message)}
              </Link>
            ) : (
              notificationText(message)
            )}
          </p>
          <time dateTime={createdAt} className="text-note text-caption">
            {formatDateTime(createdAt)}
          </time>
        </div>
        {!isRead && (
          <Button
            variant="ghost"
            size="m"
            disabled={pending}
            onClick={() => run(markRead)}
            className="max-sm:border max-sm:border-line-strong max-sm:text-ink"
          >
            Mark as read
            <span className="sr-only">: {notificationText(message)}</span>
          </Button>
        )}
      </div>
      <Button
        variant="secondary"
        size="icon"
        disabled={pending}
        aria-label={`Delete: ${notificationText(message)}`}
        className="text-danger"
        onClick={() =>
          run(() => api(`/notifications/${id}`, { method: 'DELETE' }).then(notificationsChanged))
        }
      >
        <Trash2 aria-hidden />
      </Button>
    </li>
  );
}
