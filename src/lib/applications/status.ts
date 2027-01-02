import { z } from 'zod';
import type { TimelineStep } from '@/components/ui/timeline';
import { formatDateTime } from '@/lib/format';
import type {
  Application,
  ApplicationStatus,
  InternshipSummary,
  ReceivedApplication,
  StatusChange,
} from './types';

export const applicationBadges = {
  APPLIED: { tone: 'info', label: 'Applied' },
  UNDER_REVIEW: { tone: 'warning', label: 'Under review' },
  SHORTLISTED: { tone: 'primary', label: 'Shortlisted' },
  OFFERED: { tone: 'success', label: 'Offered' },
  REJECTED: { tone: 'danger', label: 'Rejected' },
} as const;

const statuses = Object.keys(applicationBadges) as ApplicationStatus[];

export const statusTabs = [
  { value: '', label: 'All' },
  ...statuses.map((value) => ({ value, label: applicationBadges[value].label })),
];

// From the URL, which anyone can edit. Anything unusable falls back to "no filter".
export const applicationFilters = z.object({
  status: z.enum(['', ...statuses]).catch(''),
  page: z.coerce.number().int().min(1).max(100_000).catch(1),
});

const isDecided = (status: ApplicationStatus) => status === 'OFFERED' || status === 'REJECTED';

/** The "Status history" steps. Recruiters make the decision, so they see no step for it. */
export function historySteps(
  {
    status,
    appliedAt,
    internship,
  }: Pick<Application, 'status' | 'appliedAt'> & Partial<Pick<Application, 'internship'>>,
  history: StatusChange[],
  viewer: 'student' | 'recruiter' = 'student',
): TimelineStep[] {
  const steps: TimelineStep[] = history.map(({ toStatus, note, createdAt }) => ({
    state: toStatus === 'REJECTED' ? 'rejected' : 'done',
    title: applicationBadges[toStatus].label,
    text: formatDateTime(createdAt) + (note ? `. Note: ${note}` : ''),
  }));
  // Applications from before the history was saved have none.
  if (steps.length === 0) {
    steps.push({ state: 'done', title: 'Applied', text: formatDateTime(appliedAt) });
    if (status !== 'APPLIED') {
      steps.push({
        state: status === 'REJECTED' ? 'rejected' : 'done',
        title: applicationBadges[status].label,
        text: 'The date was not recorded.',
      });
    }
  }
  // Null means the internship was removed, so no decision will follow.
  if (isDecided(status) || internship === null) return steps;
  if (viewer === 'recruiter') {
    steps.push({ ...steps.pop()!, state: 'current' });
  } else {
    steps.push({ state: 'upcoming', title: 'Decision', text: 'You will see the result here.' });
  }
  return steps;
}

const choices = {
  UNDER_REVIEW: 'Let the student know you are reading it.',
  SHORTLISTED: 'Keep this student for the final choice.',
  OFFERED: 'Offer the internship. This is final.',
  REJECTED: 'This is final and cannot be changed.',
};

export type NextStatus = keyof typeof choices;

// Same steps as APPLICATION_STATUS_TRANSITIONS in the back end.
const transitions: Record<ApplicationStatus, NextStatus[]> = {
  APPLIED: ['UNDER_REVIEW', 'REJECTED'],
  UNDER_REVIEW: ['SHORTLISTED', 'REJECTED'],
  SHORTLISTED: ['OFFERED', 'REJECTED'],
  OFFERED: [],
  REJECTED: [],
};

/** The statuses a recruiter can choose next. Empty once the decision was made. */
export function nextStatuses(status: ApplicationStatus) {
  return transitions[status].map((value) => ({
    value,
    title: applicationBadges[value].label,
    text: choices[value],
  }));
}

/** Heading of the alert after a recruiter changed the status. */
export function changeTitle(status: ApplicationStatus, name: string): string {
  return {
    APPLIED: `${name} applied`,
    UNDER_REVIEW: `${name} is now under review`,
    SHORTLISTED: `${name} is now shortlisted`,
    OFFERED: `Offer sent to ${name}`,
    REJECTED: `${name} was rejected`,
  }[status];
}

export function applicantName({ studentProfile }: Pick<ReceivedApplication, 'studentProfile'>) {
  return studentProfile?.user?.fullName ?? 'Deleted student';
}

export const workModes = { ONSITE: 'On-site', REMOTE: 'Remote', HYBRID: 'Hybrid' };

/** "Hybrid, Dhaka" */
export function workplace({
  workMode,
  location,
}: Pick<InternshipSummary, 'workMode' | 'location'>): string {
  return [workModes[workMode], location].filter(Boolean).join(', ');
}
