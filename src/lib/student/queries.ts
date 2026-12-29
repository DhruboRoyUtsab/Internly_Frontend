import 'server-only';
import { ApiError } from '@/lib/api/envelope';
import { serverApi } from '@/lib/api/server';
import type { StudentProfile, Verification } from './types';

/** The API answers 404 when the student has none yet. */
async function orNull<T>(request: Promise<T>): Promise<T | null> {
  try {
    return await request;
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return null;
    throw error;
  }
}

export const getMyProfile = () => orNull(serverApi<StudentProfile>('/student-profile/me'));
export const getMyVerification = () => orNull(serverApi<Verification>('/student-verification/me'));
