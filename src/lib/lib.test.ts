import { describe, expect, it, vi } from 'vitest';
import { pageNumbers } from '@/components/ui/table';
import { ApiError, readEnvelope } from './api/envelope';
import { isExpired } from './auth/tokens';
import { cn } from './cn';
import { applyServerError } from './forms';

const jwt = (payload: object) => `h.${btoa(JSON.stringify(payload))}.s`;

describe('readEnvelope', () => {
  it('returns data and meta', async () => {
    const response = Response.json({ success: true, data: [1], meta: { total: 1 } });
    await expect(readEnvelope(response)).resolves.toEqual({ data: [1], meta: { total: 1 } });
  });

  it('keeps every validation message', async () => {
    const response = Response.json({ message: ['a is bad', 'b is bad'] }, { status: 400 });
    await expect(readEnvelope(response)).rejects.toMatchObject({
      status: 400,
      messages: ['a is bad', 'b is bad'],
    });
  });

  it('survives a response that is not JSON', async () => {
    const response = new Response('<html>', { status: 502 });
    await expect(readEnvelope(response)).rejects.toMatchObject({ status: 502, messages: [] });
  });
});

describe('isExpired', () => {
  const now = 1_000_000_000;

  it('accepts a token with time left', () => {
    expect(isExpired(jwt({ exp: now / 1000 + 60 }), now)).toBe(false);
  });

  it('rejects missing, broken, expired and nearly expired tokens', () => {
    expect(isExpired(undefined, now)).toBe(true);
    expect(isExpired('nonsense', now)).toBe(true);
    expect(isExpired(jwt({ exp: now / 1000 - 1 }), now)).toBe(true);
    expect(isExpired(jwt({ exp: now / 1000 + 10 }), now)).toBe(true);
  });
});

describe('applyServerError', () => {
  const form = () => ({
    setError: vi.fn(),
    getValues: vi.fn(() => ({ email: '', password: '' })),
  });

  it('puts field messages beside the field and the rest on the form', () => {
    const f = form();
    applyServerError(f as never, new ApiError(400, ['email must be an email', 'Try later']));
    expect(f.setError).toHaveBeenCalledWith('email', {
      type: 'server',
      message: 'email must be an email',
    });
    expect(f.setError).toHaveBeenCalledWith('root.server', { message: 'Try later' });
  });

  it('puts a 409 on the given field', () => {
    const f = form();
    applyServerError(f as never, new ApiError(409, ['Email already used']), 'email' as never);
    expect(f.setError).toHaveBeenCalledExactlyOnceWith('email', {
      type: 'server',
      message: 'Email already used',
    });
  });
});

describe('pageNumbers', () => {
  it('marks gaps', () => {
    expect(pageNumbers(5, 10)).toEqual([1, null, 4, 5, 6, null, 10]);
    expect(pageNumbers(1, 1)).toEqual([1]);
    expect(pageNumbers(1, 3)).toEqual([1, 2, 3]);
  });
});

describe('cn', () => {
  it('keeps a text size next to a text colour', () => {
    expect(cn('text-body', 'text-ink')).toBe('text-body text-ink');
    expect(cn('text-body', 'text-body-s')).toBe('text-body-s');
  });
});
