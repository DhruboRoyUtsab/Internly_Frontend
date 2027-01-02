import { z } from 'zod';
import { applicationBadges } from '@/lib/applications/status';
import type { ApplicationStatus } from '@/lib/applications/types';

export interface Notification {
  id: string;
  /** The API may add types later. */
  type: string;
  title: string;
  message: string;
  relatedEntityId: string | null;
  isRead: boolean;
  createdAt: string;
}

export const notificationTabs = [
  { value: '', label: 'All' },
  { value: 'unread', label: 'Unread' },
  { value: 'read', label: 'Read' },
];

/** Read from the URL. */
export const notificationFilters = z.object({
  show: z.enum(['', 'unread', 'read']).catch(''),
  page: z.coerce.number().int().min(1).max(100_000).catch(1),
});

const pages: Record<string, string> = {
  APPLICATION_SUBMITTED: '/student/applications',
  APPLICATION_STATUS_UPDATED: '/student/applications',
  APPLICATION_RECEIVED: '/recruiter/applicants',
  INTERNSHIP_MATCH: '/internships',
  INTERNSHIP_REMOVED: '/student/applications',
};

/** Students have one verification request, so its page needs no id. */
const VERIFICATION = /^VERIFICATION_(APPROVED|REJECTED)$/;

/** The page a notification is about, or null when there is none. */
export function notificationHref({
  type,
  relatedEntityId,
}: Pick<Notification, 'type' | 'relatedEntityId'>): string | null {
  if (VERIFICATION.test(type)) return '/student/verification';
  const page = Object.hasOwn(pages, type) && pages[type];
  return page && relatedEntityId ? `${page}/${relatedEntityId}` : null;
}

/** The API writes the status as "UNDER_REVIEW"; the rest of the site says "Under review". */
export function notificationText(message: string): string {
  return message.replace(/( is now )([A-Z_]+)\.$/, (whole, before: string, status: string) =>
    Object.hasOwn(applicationBadges, status)
      ? `${before}${applicationBadges[status as ApplicationStatus].label}.`
      : whole,
  );
}
