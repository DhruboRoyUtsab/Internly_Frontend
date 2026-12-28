'use server';

import { ApiError } from '@/lib/api/envelope';
import { forwardedFor } from '@/lib/api/forwarded';
import { publicApi } from '@/lib/api/server';
import { landingPath } from '@/lib/auth/landing';
import { setSession } from '@/lib/auth/session';
import type { Tokens } from '@/lib/auth/tokens';
import type { User } from '@/lib/auth/types';
import {
  loginSchema,
  registerSchema,
  type LoginValues,
  type RegisterValues,
} from '@/lib/validation/auth';

// Login runs on the server so that the tokens go straight into httpOnly cookies.

/** Errors thrown by a Server Action lose their message in production, so return them. */
type Failure = { ok: false; status: number; messages: string[] };

function failure(error: unknown): Failure {
  if (error instanceof ApiError) {
    return { ok: false, status: error.status, messages: error.messages };
  }
  console.error(error);
  return {
    ok: false,
    status: 502,
    messages: ['The server cannot be reached. Please try again.'],
  };
}

const invalid: Failure = { ok: false, status: 400, messages: ['Check the form and try again.'] };

async function startSession(values: LoginValues): Promise<User> {
  const tokens = await publicApi<Tokens>('/auth/login', {
    method: 'POST',
    body: values,
    headers: await forwardedFor(),
    cache: 'no-store',
  });
  const user = await publicApi<User>('/users/me', {
    headers: { Authorization: `Bearer ${tokens.accessToken}` },
    cache: 'no-store',
  });
  await setSession(tokens);
  return user;
}

export async function login(
  values: LoginValues,
  next: string | null,
): Promise<{ ok: true; path: string } | Failure> {
  const parsed = loginSchema.safeParse(values);
  if (!parsed.success) return invalid;
  try {
    const user = await startSession(parsed.data);
    return { ok: true, path: landingPath(user.role, next) };
  } catch (error) {
    return failure(error);
  }
}

export async function register(
  role: 'student' | 'recruiter',
  values: RegisterValues,
): Promise<{ ok: true } | Failure> {
  const parsed = registerSchema.safeParse(values);
  if (!parsed.success || !['student', 'recruiter'].includes(role)) return invalid;
  try {
    await publicApi(`/auth/register/${role}`, {
      method: 'POST',
      body: parsed.data,
      headers: await forwardedFor(),
      cache: 'no-store',
    });
  } catch (error) {
    return failure(error);
  }

  // Sign in too, so the next screens know the email and can open the profile. The account
  // exists by now: if this fails, the user can still verify and sign in by hand.
  try {
    await startSession({ email: parsed.data.email, password: parsed.data.password });
  } catch (error) {
    console.error('Sign-in after registration failed', error);
  }
  return { ok: true };
}
