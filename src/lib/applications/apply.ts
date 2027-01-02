import type { TimelineStep } from '@/components/ui/timeline';
import { ApiError } from '@/lib/api/envelope';
import type { Verification } from '@/lib/student/types';
import type { PublicInternship } from './types';

/** Why the form is not shown, or null when the student can apply. */
export function applyBlock(
  internship: Pick<PublicInternship, 'deadline' | 'isPremiumExclusive' | 'isLocked'>,
  verification: Pick<Verification, 'status'> | null,
  now = Date.now(),
): 'closed' | 'unverified' | 'premium' | null {
  if (new Date(internship.deadline).getTime() < now) return 'closed';
  if (verification?.status !== 'APPROVED') return 'unverified';
  // Everything is unlocked for Premium students only.
  if (internship.isPremiumExclusive && internship.isLocked) return 'premium';
  return null;
}

/** "What to do next" for a student who is not verified. */
export function verifySteps(status: Verification['status'] | undefined): TimelineStep[] {
  const pending = status === 'PENDING';
  return [
    pending
      ? { state: 'done', title: 'Student document submitted', text: 'We have your document.' }
      : status === 'REJECTED'
        ? {
            state: 'rejected',
            title: 'Send a new student document',
            text: 'The last one was not approved. See the reason on the Verification page.',
          }
        : {
            state: 'current',
            title: 'Submit your student document',
            text: 'Upload your student ID card or enrolment letter.',
          },
    {
      state: pending ? 'current' : 'upcoming',
      title: 'Wait for admin review',
      text: 'You will see the result on the Verification page.',
    },
    {
      state: 'upcoming',
      title: 'Come back and apply',
      text: 'Save this internship so you can find it again.',
    },
  ];
}

/** Where to show a failed submit: beside the resume, or in an alert above the form. */
export type SendProblem =
  { resume: string } | { title: string; text: string; link?: { href: string; label: string } };

export function sendProblem(error: unknown): SendProblem {
  const status = error instanceof ApiError ? error.status : 0;
  const message = error instanceof ApiError ? error.message : '';
  if (status === 413) return { resume: 'This file is larger than 5 MB.' };
  if (status === 400 && /\b(resume|file)\b/i.test(message)) return { resume: message };
  if (status === 401) {
    return { title: 'You are signed out', text: 'Copy your letter, sign in again and send it.' };
  }
  // 409 is about the internship or an earlier application, 403 about the account.
  if (status === 409 && /already applied/i.test(message)) {
    return {
      title: 'You have already applied to this internship',
      text: 'You can apply once. Follow the first application instead.',
      link: { href: '/student/applications', label: 'My applications' },
    };
  }
  if (status === 409 || status === 404) {
    return {
      title: message.replace(/\.$/, ''),
      text: 'Your application was not sent. You can still browse other internships.',
      link: { href: '/internships', label: 'Browse internships' },
    };
  }
  if (status === 400 || status === 403 || status === 429) {
    return { title: message.replace(/\.$/, ''), text: 'Your application was not sent.' };
  }
  // No connection, a server fault, or the file was moved or changed after it was chosen.
  // The answer can get lost after the application was saved, so this does not say "not sent".
  return {
    title: 'We could not confirm that your application was sent',
    text: 'Check your connection and try again. If you moved or changed the resume file, choose it again.',
  };
}
