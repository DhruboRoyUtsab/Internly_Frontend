import type { TimelineStep } from '@/components/ui/timeline';
import { formatDateTime } from '@/lib/format';
import { webUrl } from './profile';
import type { Verification } from './types';

export const statusBadges = {
  PENDING: { tone: 'warning', label: 'Pending' },
  APPROVED: { tone: 'success', label: 'Approved' },
  REJECTED: { tone: 'danger', label: 'Rejected' },
} as const;

/** A new document after a rejection reuses the request, so its upload time is the true one. */
export function submittedAt({ document, createdAt }: Verification): string {
  return document?.uploadedAt ?? createdAt;
}

/** The "Request status" steps. */
export function requestSteps(request: Verification): TimelineStep[] {
  const { status, adminNote, reviewedAt } = request;
  const submitted: TimelineStep = {
    state: 'done',
    title: 'Document submitted',
    text: formatDateTime(submittedAt(request)),
  };
  const reviewed = reviewedAt ? formatDateTime(reviewedAt) : 'Finished';

  if (status === 'REJECTED') {
    return [submitted, { state: 'rejected', title: 'Not approved', text: reviewed }];
  }
  if (status === 'APPROVED') {
    return [
      submitted,
      { state: 'done', title: 'Admin review', text: reviewed },
      {
        state: 'done',
        title: 'Approved',
        text: adminNote ? `Note from admin: ${adminNote}` : 'Your student status is confirmed.',
      },
    ];
  }
  return [
    submitted,
    { state: 'current', title: 'Admin review', text: 'An admin is checking your details.' },
    { state: 'upcoming', title: 'Decision', text: 'You will see the result here.' },
  ];
}

/** Name and address of the file. Requests from before file upload hold a link instead. */
export function documentLink(request: Verification): { name: string; href: string | null } {
  if (request.document) {
    return {
      name: request.document.fileName,
      href: `/api/backend/student-verification/${request.id}/document`,
    };
  }
  return { name: 'Document link', href: webUrl(request.documentUrl) };
}
