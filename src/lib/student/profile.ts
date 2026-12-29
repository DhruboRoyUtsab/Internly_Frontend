import type { TimelineStep } from '@/components/ui/timeline';
import type { StudentProfile, Verification } from './types';

export const verificationBadges = {
  NONE: { tone: 'neutral', label: 'Not verified' },
  PENDING: { tone: 'warning', label: 'Verification pending' },
  APPROVED: { tone: 'success', label: 'Verified student' },
  REJECTED: { tone: 'danger', label: 'Document rejected' },
} as const;

export function hasDetails(profile: StudentProfile | null): profile is StudentProfile {
  if (!profile) return false;
  const { institution, degreeProgram, department, studyYear, graduationYear } = profile;
  const { skills, interests, portfolioUrl } = profile;
  return [
    institution,
    degreeProgram,
    department,
    studyYear,
    graduationYear,
    skills,
    interests,
    portfolioUrl,
  ].some(Boolean);
}

/** "BSc in Computer Science, year 3", or as much of it as is known. */
export function studySummary(profile: StudentProfile | null): string {
  const program = profile?.degreeProgram || profile?.department || profile?.institution;
  const year = profile?.studyYear && `year ${profile.studyYear}`;
  if (program) return year ? `${program}, ${year}` : program;
  return year ? `Year ${profile.studyYear}` : 'No university details yet';
}

/** The "Before you can apply" checklist. */
export function applySteps(
  user: { email: string; emailVerified: boolean },
  profile: StudentProfile | null,
  verification: Verification | null,
): TimelineStep[] {
  const steps: TimelineStep[] = [
    user.emailVerified
      ? { state: 'done', title: 'Email verified', text: `${user.email} is confirmed.` }
      : {
          state: 'upcoming',
          title: 'Verify your email',
          text: `Use the token we sent to ${user.email}.`,
        },
    {
      state: hasDetails(profile) ? 'done' : 'upcoming',
      title: 'Add your university details',
      text: 'Institution, degree, skills and interests.',
    },
    {
      NONE: {
        state: 'upcoming',
        title: 'Submit your student document',
        text: 'An admin checks it before you can apply.',
      } as const,
      PENDING: {
        state: 'current',
        title: 'Student document submitted',
        text: 'An admin is checking it.',
      } as const,
      APPROVED: {
        state: 'done',
        title: 'Student document approved',
        text: 'You can apply to internships.',
      } as const,
      REJECTED: {
        state: 'rejected',
        title: 'Student document rejected',
        text: 'Submit a new one to try again.',
      } as const,
    }[verification?.status ?? 'NONE'],
  ];
  // The first step the student can act on is the one to highlight.
  const next = steps.findIndex((step) => step.state === 'upcoming');
  if (next >= 0) steps[next] = { ...steps[next], state: 'current' };
  return steps;
}

/** Adds the missing "https://" and refuses anything that is not a web address. */
export function webUrl(text: string | null | undefined): string | null {
  const value = text?.trim();
  if (!value) return null;
  try {
    const url = new URL(/^[a-z][a-z\d+.-]*:/i.test(value) ? value : `https://${value}`);
    return /^https?:$/.test(url.protocol) && url.hostname.includes('.') ? url.href : null;
  } catch {
    return null;
  }
}
