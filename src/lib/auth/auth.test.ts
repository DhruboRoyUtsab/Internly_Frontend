import { describe, expect, it } from 'vitest';
import {
  emailSchema,
  loginSchema,
  registerSchema,
  resetPasswordSchema,
} from '@/lib/validation/auth';
import { landingPath } from './landing';

describe('landingPath', () => {
  it('sends each role to its own start page', () => {
    expect(landingPath('STUDENT')).toBe('/student/profile');
    expect(landingPath('RECRUITER', null)).toBe('/recruiter/internships');
    expect(landingPath('ADMIN', '')).toBe('/admin/users');
  });

  it('returns to the page the user asked for', () => {
    expect(landingPath('ADMIN', '/admin/users?page=2')).toBe('/admin/users?page=2');
    expect(landingPath('STUDENT', '/account')).toBe('/account');
  });

  it.each([
    'https://evil.com',
    '//evil.com',
    '/\\evil.com',
    '/\t/evil.com',
    'javascript:alert(1)',
    '/admin/users',
    '/x/../admin/users',
  ])('ignores %j for a student', (next) => {
    expect(landingPath('STUDENT', next)).toBe('/student/profile');
  });
});

describe('auth schemas', () => {
  const valid = { fullName: 'Bishal Paul', email: 'bishal@aiub.edu', password: 'Str0ngPass1' };

  it('accepts valid values and trims them', () => {
    expect(registerSchema.parse({ ...valid, fullName: ' Bishal ', email: ' a@b.co ' })).toEqual({
      fullName: 'Bishal',
      email: 'a@b.co',
      password: 'Str0ngPass1',
    });
  });

  it.each(['Sh0rt', 'alllower1', 'ALLUPPER1', 'NoNumbers'])(
    'rejects the password %s',
    (password) => {
      expect(registerSchema.safeParse({ ...valid, password }).success).toBe(false);
      expect(loginSchema.safeParse({ ...valid, password }).success).toBe(false);
      expect(resetPasswordSchema.safeParse({ token: 'x', password }).success).toBe(false);
    },
  );

  it('rejects bad emails and long or blank names', () => {
    expect(emailSchema.safeParse({ email: 'nope' }).success).toBe(false);
    expect(registerSchema.safeParse({ ...valid, fullName: '   ' }).success).toBe(false);
    expect(registerSchema.safeParse({ ...valid, fullName: 'a'.repeat(101) }).success).toBe(false);
  });

  it('gives an empty password one clear message', () => {
    const result = loginSchema.safeParse({ email: 'a@b.co', password: '' });
    expect(result.error?.issues.map((issue) => issue.message)).toEqual(['Enter your password.']);
  });
});
