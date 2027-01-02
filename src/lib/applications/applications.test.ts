import { describe, expect, it } from 'vitest';
import { ApiError } from '@/lib/api/envelope';
import { applicationSchema, statusSchema } from '@/lib/validation/application';
import { applyBlock, sendProblem, verifySteps } from './apply';
import {
  applicationFilters,
  changeTitle,
  historySteps,
  nextStatuses,
  statusTabs,
  workplace,
} from './status';
import type { ApplicationStatus, StatusChange } from './types';

const MB = 1024 * 1024;

describe('applicationSchema', () => {
  const pdf = (size = 100, start = '%PDF-1.7') => {
    const data = new Uint8Array(size);
    data.set(new TextEncoder().encode(start).slice(0, size));
    return new File([data], 'resume.pdf', { type: 'application/pdf' });
  };
  const check = async (coverLetterText: string, resume: File | null = null) => {
    const result = await applicationSchema.safeParseAsync({ coverLetterText, resume });
    return result.success
      ? result.data
      : result.error.issues.map((issue) => [issue.path[0], issue.message]);
  };

  it('needs a letter, and trims it', async () => {
    expect(await check('  Hello\nthere ')).toEqual({
      coverLetterText: 'Hello\nthere',
      resume: null,
    });
    expect(await check(' \n ')).toEqual([
      ['coverLetterText', 'Write a cover letter before you send.'],
    ]);
  });

  it('accepts a PDF of up to 5 MB', async () => {
    expect(await check('Hi', pdf(5 * MB))).toHaveProperty('resume');
    expect(await check('Hi', pdf(5 * MB + 1))).toEqual([
      ['resume', 'This file is larger than 5 MB.'],
    ]);
    expect(await check('Hi', pdf(0))).toEqual([['resume', 'This file is empty.']]);
    expect(await check('Hi', pdf(100, 'PK zip'))).toEqual([['resume', 'This is not a PDF file.']]);
  });
});

describe('applyBlock', () => {
  const now = Date.parse('2026-12-20T00:00:00Z');
  const internship = {
    deadline: '2026-12-21T00:00:00Z',
    isPremiumExclusive: false,
    isLocked: true,
  };
  const approved = { status: 'APPROVED' } as const;

  it('lets verified students apply until the deadline', () => {
    expect(applyBlock(internship, approved, now)).toBeNull();
    expect(applyBlock({ ...internship, deadline: '2026-12-19T00:00:00Z' }, approved, now)).toBe(
      'closed',
    );
  });

  it('asks for verification first', () => {
    for (const verification of [null, { status: 'PENDING' }, { status: 'REJECTED' }] as const) {
      expect(applyBlock(internship, verification, now)).toBe('unverified');
    }
  });

  it('keeps Premium internships for Premium students', () => {
    const exclusive = { ...internship, isPremiumExclusive: true };
    expect(applyBlock(exclusive, approved, now)).toBe('premium');
    expect(applyBlock({ ...exclusive, isLocked: false }, approved, now)).toBeNull();
  });
});

it('shows which verification step comes next', () => {
  const states = (status?: 'PENDING' | 'REJECTED') => verifySteps(status).map((step) => step.state);
  expect(states()).toEqual(['current', 'upcoming', 'upcoming']);
  expect(states('PENDING')).toEqual(['done', 'current', 'upcoming']);
  expect(states('REJECTED')).toEqual(['rejected', 'upcoming', 'upcoming']);
});

describe('sendProblem', () => {
  const problem = (status: number, message: string) => sendProblem(new ApiError(status, [message]));

  it('puts file errors beside the resume', () => {
    expect(problem(413, 'File too large')).toEqual({ resume: 'This file is larger than 5 MB.' });
    expect(problem(400, 'The resume must be a PDF file')).toEqual({
      resume: 'The resume must be a PDF file',
    });
  });

  it('says what went wrong and where to go', () => {
    expect(problem(409, 'The application deadline has passed.')).toMatchObject({
      title: 'The application deadline has passed',
      link: { href: '/internships' },
    });
    expect(problem(409, 'You have already applied to this internship.')).toMatchObject({
      link: { href: '/student/applications' },
    });
    expect(problem(403, 'Your student account is not verified yet.')).toEqual({
      title: 'Your student account is not verified yet',
      text: 'Your application was not sent.',
    });
  });

  it('does not claim that nothing was sent when that is unknown', () => {
    for (const error of [new TypeError('Failed to fetch'), new ApiError(502, ['Unreachable'])]) {
      expect(sendProblem(error)).toMatchObject({
        title: 'We could not confirm that your application was sent',
      });
    }
  });
});

describe('historySteps', () => {
  const at = '2026-11-22T05:20:00Z';
  const change = (toStatus: ApplicationStatus, note: string | null = null): StatusChange => ({
    id: toStatus,
    toStatus,
    note,
    createdAt: at,
  });
  const steps = (status: ApplicationStatus, history: StatusChange[]) =>
    historySteps({ status, appliedAt: at }, history).map((step) => [
      step.state,
      step.title,
      step.text,
    ]);

  it('lists each change, then the decision still to come', () => {
    const history = [change('APPLIED'), change('SHORTLISTED', 'Strong project.')];
    expect(steps('SHORTLISTED', history)).toEqual([
      ['done', 'Applied', '22 Nov 2026, 11:20 AM'],
      ['done', 'Shortlisted', '22 Nov 2026, 11:20 AM. Note: Strong project.'],
      ['upcoming', 'Decision', 'You will see the result here.'],
    ]);
  });

  it('ends with the decision', () => {
    const last = (status: ApplicationStatus) =>
      steps(status, [change('APPLIED'), change(status)])
        .at(-1)
        ?.slice(0, 2);
    expect(last('OFFERED')).toEqual(['done', 'Offered']);
    expect(last('REJECTED')).toEqual(['rejected', 'Rejected']);
  });

  it('promises no decision once the internship was removed', () => {
    const application = { status: 'APPLIED', appliedAt: at, internship: null } as const;
    expect(historySteps(application, [change('APPLIED')]).map(({ title }) => title)).toEqual([
      'Applied',
    ]);
  });

  it('shows recruiters where the application is now', () => {
    const states = (status: ApplicationStatus) =>
      historySteps({ status, appliedAt: at }, [change('APPLIED'), change(status)], 'recruiter').map(
        (step) => step.state,
      );
    expect(states('UNDER_REVIEW')).toEqual(['done', 'current']);
    expect(states('OFFERED')).toEqual(['done', 'done']);
  });

  it('works without a saved history', () => {
    expect(steps('APPLIED', []).map(([, title]) => title)).toEqual(['Applied', 'Decision']);
    expect(steps('REJECTED', []).map(([, title]) => title)).toEqual(['Applied', 'Rejected']);
  });
});

describe('changing the status', () => {
  it('offers only the steps the API accepts', () => {
    const next = (status: ApplicationStatus) => nextStatuses(status).map((option) => option.value);
    expect(next('APPLIED')).toEqual(['UNDER_REVIEW', 'REJECTED']);
    expect(next('UNDER_REVIEW')).toEqual(['SHORTLISTED', 'REJECTED']);
    expect(next('SHORTLISTED')).toEqual(['OFFERED', 'REJECTED']);
    expect([...next('OFFERED'), ...next('REJECTED')]).toEqual([]);
  });

  it('limits the note like the API', () => {
    const valid = (note: string) => statusSchema.safeParse({ status: 'OFFERED', note }).success;
    expect([valid(''), valid('a'.repeat(500)), valid('a'.repeat(501))]).toEqual([
      true,
      true,
      false,
    ]);
  });

  it('confirms the change', () => {
    expect(changeTitle('OFFERED', 'Sam')).toBe('Offer sent to Sam');
    expect(changeTitle('SHORTLISTED', 'Sam')).toBe('Sam is now shortlisted');
  });
});

it('reads filters from the URL and ignores unusable ones', () => {
  expect(applicationFilters.parse({ status: 'OFFERED', page: '2' })).toEqual({
    status: 'OFFERED',
    page: 2,
  });
  expect(applicationFilters.parse({ status: ['X'], page: '-1' })).toEqual({ status: '', page: 1 });
  expect(statusTabs.map((tab) => tab.label)).toEqual([
    'All',
    'Applied',
    'Under review',
    'Shortlisted',
    'Offered',
    'Rejected',
  ]);
});

it('describes the workplace', () => {
  expect(workplace({ workMode: 'HYBRID', location: 'Dhaka' })).toBe('Hybrid, Dhaka');
  expect(workplace({ workMode: 'REMOTE', location: null })).toBe('Remote');
});
