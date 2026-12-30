import { formatShortDate } from '@/lib/format';

export interface RecruiterDashboard {
  open: number;
  closed: number;
  applicants: number;
  waiting: number;
  /** The last six weeks, oldest first; `week` is the Monday, "2026-11-16". */
  weekly: { week: string; count: number }[];
  byStatus: { status: string; count: number }[];
}

const statusNames: Record<string, string> = {
  APPLIED: 'Applied',
  UNDER_REVIEW: 'Under review',
  SHORTLISTED: 'Shortlisted',
  OFFERED: 'Offered',
  REJECTED: 'Rejected',
};

export const statusName = (status: string) => statusNames[status] ?? status;

/** "16 Nov" on the axis, "Week of 16 Nov 2026" in the tooltip. */
export function weekPoint({ week, count }: RecruiterDashboard['weekly'][number]) {
  const date = formatShortDate(`${week}T12:00:00+06:00`);
  return { label: date.replace(/ \d{4}$/, ''), name: `Week of ${date}`, value: count };
}
