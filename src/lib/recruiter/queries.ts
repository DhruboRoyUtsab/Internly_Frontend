import 'server-only';
import { serverApi } from '@/lib/api/server';

export interface RecruiterProfile {
  recruiterId: string;
  phone: string | null;
  /** A link the recruiter gave, or the path of an uploaded photo. */
  ImageURL: string | null;
  bio: string | null;
}

export const getRecruiterProfile = (userId: string) =>
  serverApi<RecruiterProfile>(`/recruiters/profile/${userId}`);
