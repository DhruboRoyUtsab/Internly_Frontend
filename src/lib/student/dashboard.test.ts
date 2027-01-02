import { describe, expect, it } from 'vitest';
import type { ApplicationStatus, InternshipSummary } from '@/lib/applications/types';
import type { SavedInternship } from '@/lib/saved/types';
import { byStatus, closingSoon, perWeek, summarize, verificationNotice } from './dashboard';

const sent = (status: ApplicationStatus, appliedAt = '2026-11-18T06:00:00Z') => ({
  status,
  appliedAt,
});

describe('student dashboard', () => {
  const applications = [
    sent('APPLIED'),
    sent('APPLIED'),
    sent('UNDER_REVIEW'),
    sent('SHORTLISTED'),
    sent('OFFERED'),
    sent('REJECTED'),
  ];

  it('counts applications for the summary', () => {
    expect(summarize(applications)).toEqual({ applied: 6, inProgress: 4, offers: 1 });
    expect(summarize([])).toEqual({ applied: 0, inProgress: 0, offers: 0 });
    // Nobody will look at an application to a removed internship.
    expect(summarize([{ ...sent('APPLIED'), internship: null }])).toMatchObject({
      applied: 1,
      inProgress: 0,
    });
  });

  it('counts applications by status, with zeros', () => {
    expect(byStatus(applications).map(({ value }) => value)).toEqual([2, 1, 1, 1, 1]);
    expect(byStatus([]).map(({ label, value }) => `${label} ${value}`)).toEqual([
      'Applied 0',
      'Under review 0',
      'Shortlisted 0',
      'Offered 0',
      'Rejected 0',
    ]);
  });

  it('counts the last six weeks from Monday, in Dhaka time', () => {
    const now = Date.parse('2026-11-18T06:00:00Z'); // A Wednesday.
    const weeks = perWeek(
      [
        sent('APPLIED', '2026-11-15T17:59:59Z'), // Sunday 23:59 in Dhaka.
        sent('APPLIED', '2026-11-15T18:00:00Z'), // Monday 00:00 in Dhaka.
        sent('APPLIED', '2026-11-18T05:00:00Z'),
        sent('APPLIED', '2026-10-11T17:00:00Z'), // The week before the first one.
      ],
      now,
    );
    expect(weeks.map(({ label, value }) => `${label}: ${value}`)).toEqual([
      '12 Oct: 0',
      '19 Oct: 0',
      '26 Oct: 0',
      '2 Nov: 0',
      '9 Nov: 1',
      '16 Nov: 2',
    ]);
    expect(weeks[5].name).toBe('Week of 16 Nov 2026');
  });

  it('lists open saved internships by deadline', () => {
    const saved = (id: string, deadline: string, status: InternshipSummary['status'] = 'ACTIVE') =>
      ({ internship: { id, deadline, status } }) as SavedInternship;
    const list = [
      saved('late', '2026-12-30T00:00:00Z'),
      saved('past', '2026-11-01T00:00:00Z'),
      saved('soon', '2026-12-18T00:00:00Z'),
      saved('closed', '2026-12-19T00:00:00Z', 'INACTIVE'),
      { internship: null } as SavedInternship,
    ];
    expect(closingSoon(list, Date.parse('2026-11-18T00:00:00Z')).map(({ id }) => id)).toEqual([
      'soon',
      'late',
    ]);
  });

  it('says what is missing before a student can apply', () => {
    expect(verificationNotice({ status: 'APPROVED' })).toBeNull();
    expect(verificationNotice(null)?.link).toBe('Get verified');
    expect(verificationNotice({ status: 'REJECTED' })?.link).toBe('Send a new document');
  });
});
