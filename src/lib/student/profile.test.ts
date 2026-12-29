import { describe, expect, it } from 'vitest';
import { formatDate } from '@/lib/format';
import { addTags, splitTags } from '@/lib/tags';
import { changePasswordSchema } from '@/lib/validation/auth';
import { profileSchema } from '@/lib/validation/profile';
import { applySteps, hasDetails, studySummary, webUrl } from './profile';
import type { StudentProfile, Verification } from './types';

const empty: StudentProfile = {
  id: 'p1',
  userId: 'u1',
  institution: null,
  degreeProgram: null,
  department: null,
  studyYear: null,
  graduationYear: null,
  skills: null,
  interests: null,
  portfolioUrl: null,
};
const user = { email: 'b@x.test', emailVerified: true };
const request = (status: Verification['status']) => ({ status }) as Verification;

describe('profileSchema', () => {
  const blank = {
    institution: '',
    degreeProgram: '',
    department: '',
    studyYear: '',
    graduationYear: '',
    skills: [],
    interests: [],
    portfolioUrl: '',
  };
  const errorsOf = (values: object) =>
    profileSchema.safeParse({ ...blank, ...values }).error?.issues.map((i) => i.path[0]);

  it('sends null for every emptied field, so the API clears it', () => {
    expect(Object.values(profileSchema.parse(blank))).toEqual(Array(8).fill(null));
  });

  it('turns the form into what the API stores', () => {
    const values = {
      ...blank,
      institution: '  AIUB ',
      studyYear: '3',
      skills: ['Java', 'SQL'],
      portfolioUrl: 'github.com/bishal',
    };
    expect(profileSchema.parse(values)).toMatchObject({
      institution: 'AIUB',
      studyYear: 3,
      skills: 'Java, SQL',
      portfolioUrl: 'https://github.com/bishal',
    });
  });

  it('applies the limits of the DTO', () => {
    expect(errorsOf({ institution: 'a'.repeat(150), department: 'a'.repeat(100) })).toBeUndefined();
    expect(errorsOf({ institution: 'a'.repeat(151) })).toEqual(['institution']);
    expect(errorsOf({ department: 'a'.repeat(101) })).toEqual(['department']);
    // The ", " between two skills counts too.
    expect(errorsOf({ skills: ['a'.repeat(249), 'b'.repeat(249)] })).toBeUndefined();
    expect(errorsOf({ skills: ['a'.repeat(249), 'b'.repeat(250)] })).toEqual(['skills']);
    expect(errorsOf({ portfolioUrl: `x.test/${'a'.repeat(250)}` })).toEqual(['portfolioUrl']);
  });
});

describe('webUrl', () => {
  it('accepts web addresses and adds a missing https', () => {
    expect(webUrl('https://a.test/b')).toBe('https://a.test/b');
    expect(webUrl(' a.test ')).toBe('https://a.test/');
  });

  it.each([
    '',
    null,
    'javascript:alert(1)',
    'data:text/html,x',
    'my site',
    'portfolio',
    'ftp://a.b',
  ])('refuses %j', (value) => expect(webUrl(value)).toBeNull());
});

describe('tags', () => {
  it('splits, trims and drops blanks and repeats', () => {
    expect(splitTags('Java, SQL,, java ,  Node   JS')).toEqual(['Java', 'SQL', 'Node JS']);
    expect(splitTags(null)).toEqual([]);
    expect(addTags(['Java'], ' ')).toEqual(['Java']);
  });
});

describe('profile page', () => {
  it('knows whether anything was filled in', () => {
    expect([null, empty, { ...empty, skills: 'Java' }].map(hasDetails)).toEqual([
      false,
      false,
      true,
    ]);
  });

  it('sums up the studies with what is known', () => {
    expect(studySummary(null)).toBe('No university details yet');
    expect(studySummary({ ...empty, studyYear: 3 })).toBe('Year 3');
    expect(studySummary({ ...empty, department: 'CSE' })).toBe('CSE');
    expect(studySummary({ ...empty, degreeProgram: 'BSc', studyYear: 3 })).toBe('BSc, year 3');
  });

  const states = (...args: Parameters<typeof applySteps>) =>
    applySteps(...args).map((step) => step.state);

  it('highlights the first step the student can take', () => {
    expect(states(user, empty, null)).toEqual(['done', 'current', 'upcoming']);
    expect(states({ ...user, emailVerified: false }, empty, null)).toEqual([
      'current',
      'upcoming',
      'upcoming',
    ]);
    expect(states(user, { ...empty, skills: 'Java' }, null)).toEqual(['done', 'done', 'current']);
  });

  it('shows where the document stands', () => {
    expect(states(user, empty, request('PENDING'))).toEqual(['done', 'current', 'current']);
    expect(states(user, empty, request('REJECTED'))).toEqual(['done', 'current', 'rejected']);
    expect(states(user, empty, request('APPROVED'))).toEqual(['done', 'current', 'done']);
  });
});

describe('changePasswordSchema', () => {
  it('needs both passwords and the rules for the new one', () => {
    const paths = (currentPassword: string, newPassword: string) =>
      changePasswordSchema
        .safeParse({ currentPassword, newPassword })
        .error?.issues.map((i) => i.path[0]);
    expect(paths('Str0ngPass1', 'N3wPassword')).toBeUndefined();
    expect(paths('', 'short')).toEqual(['currentPassword', 'newPassword']);
  });
});

it('formats dates in Dhaka time', () => {
  expect(formatDate('2026-11-17T19:00:00Z')).toBe('18 November 2026');
});
