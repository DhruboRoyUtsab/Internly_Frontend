import type { ChartPoint } from '@/components/charts/charts';
import { applicationBadges } from '@/lib/applications/status';
import type { Application, ApplicationStatus, InternshipSummary } from '@/lib/applications/types';
import { formatShortDate } from '@/lib/format';
import { isClosed } from '@/lib/saved/saved';
import type { SavedInternship } from '@/lib/saved/types';
import type { Verification } from './types';

type Sent = Pick<Application, 'status' | 'appliedAt'> & Partial<Pick<Application, 'internship'>>;

const count = (applications: Sent[], ...statuses: ApplicationStatus[]) =>
  applications.filter(({ status }) => statuses.includes(status)).length;

/** The numbers of the summary cards. */
export function summarize(applications: Sent[]) {
  // Null means the internship was removed, so nothing will happen any more.
  const open = applications.filter(({ internship }) => internship !== null);
  return {
    applied: applications.length,
    inProgress: count(open, 'APPLIED', 'UNDER_REVIEW', 'SHORTLISTED'),
    offers: count(applications, 'OFFERED'),
  };
}

/** One bar per status, in the order an application goes through them. */
export function byStatus(applications: Sent[]): ChartPoint[] {
  return (Object.keys(applicationBadges) as ApplicationStatus[]).map((status) => ({
    label: applicationBadges[status].label,
    value: count(applications, status),
  }));
}

const DAY = 86_400_000;
const DHAKA = 6 * 3_600_000; // UTC+6 all year, like the dates on the rest of the site.
const dayAndMonth = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  timeZone: 'UTC',
});

/** Days since 1970 of the Monday that starts this week. 1 January 1970 was a Thursday. */
function monday(time: number): number {
  const day = Math.floor((time + DHAKA) / DAY);
  return day - ((day + 3) % 7);
}

/** Applications sent in each of the last six weeks, oldest first. */
export function perWeek(applications: Sent[], now = Date.now()): ChartPoint[] {
  const weeks = applications.map(({ appliedAt }) => monday(Date.parse(appliedAt)));
  return Array.from({ length: 6 }, (_, index) => {
    const start = monday(now) - (5 - index) * 7;
    const date = new Date(start * DAY);
    return {
      label: dayAndMonth.format(date),
      name: `Week of ${formatShortDate(date.toISOString())}`,
      value: weeks.filter((week) => week === start).length,
    };
  });
}

/** Saved internships that still take applications, the closest deadline first. */
export function closingSoon(saved: SavedInternship[], now = Date.now()): InternshipSummary[] {
  return saved
    .flatMap(({ internship }) => internship ?? [])
    .filter((internship) => !isClosed(internship, now))
    .toSorted((a, b) => a.deadline.localeCompare(b.deadline));
}

/** What a student who cannot apply yet should do. Null once verified. */
export function verificationNotice(verification: Pick<Verification, 'status'> | null) {
  switch (verification?.status) {
    case 'APPROVED':
      return null;
    case 'PENDING':
      return {
        title: 'We are checking your document',
        text: 'You can apply as soon as an admin approves it.',
        link: 'See the request',
      };
    case 'REJECTED':
      return {
        title: 'Your document was not approved',
        text: 'Read the reason and send a new one, then you can apply.',
        link: 'Send a new document',
      };
    default:
      return {
        title: 'Get verified before you apply',
        text: 'Upload your student ID. An admin checks it, then you can apply.',
        link: 'Get verified',
      };
  }
}
