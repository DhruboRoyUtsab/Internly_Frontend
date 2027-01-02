import 'server-only';
import {
  getAllOwn,
  getList,
  getOwnList,
  orNull,
  type ListQuery as PageQuery,
} from '@/lib/api/lists';
import { serverApi } from '@/lib/api/server';
import type { AccessTier } from '@/lib/internships/types';
import type { Application, PublicInternship, ReceivedApplication, StatusChange } from './types';

export async function getInternship(id: string): Promise<PublicInternship | null> {
  const result = await orNull(
    serverApi<{ internship: PublicInternship }>(`/public/internships/${encodeURIComponent(id)}`),
  );
  return result && result.internship;
}

type ListQuery = PageQuery & { status: string };

export const listMyApplications = (query: ListQuery) =>
  getOwnList<Application>('/applications/me', query);

export const listAllMyApplications = () => getAllOwn<Application>('/applications/me');

/** Null unless the internship is the recruiter's own. */
export const listApplicants = (internshipId: string, query: ListQuery) =>
  getList<ReceivedApplication>(
    `/internships/${encodeURIComponent(internshipId)}/applications`,
    query,
  );

/** For recruiters. Unlike the public one, this also finds closed internships. */
export const getOwnInternship = (id: string) =>
  orNull(serverApi<{ id: string; title: string }>(`/internships/${encodeURIComponent(id)}`));

/** For the student who applied and the recruiter who posted the internship. */
export async function getApplication(id: string) {
  const path = `/applications/${encodeURIComponent(id)}` as const;
  const [application, history] = await Promise.all([
    orNull(serverApi<Application & ReceivedApplication>(path)),
    orNull(serverApi<StatusChange[]>(`${path}/history`)),
  ]);
  return application && { application, history: history ?? [] };
}

// The API has no lookup for one internship, so these read the newest 100. Beyond that the
// API still refuses a second application or save with 409.

export async function findMyApplication(internshipId: string): Promise<Application | undefined> {
  const { items } = await listMyApplications({ page: 1, limit: 100, status: '' });
  return items.find((application) => application.internshipId === internshipId);
}

/** Null when the student's profile was deleted, so nothing can be saved. */
async function savedIds(): Promise<Set<string> | null> {
  const saved = await orNull(
    serverApi<{ items: { internshipId: string }[] }>('/saved-internships?limit=100'),
  );
  return saved && new Set(saved.items.map((item) => item.internshipId));
}

export async function isSaved(internshipId: string): Promise<boolean> {
  return !!(await savedIds())?.has(internshipId);
}

/**
 * For the public internship pages: null when the visitor cannot save internships.
 * Those pages also work without the saved ones, so an error only hides the buttons.
 */
export async function savedIdsFor(tier: AccessTier): Promise<Set<string> | null> {
  if (tier !== 'FREE' && tier !== 'PREMIUM') return null;
  return savedIds().catch((error) => {
    console.error('Could not load the saved internships', error);
    return null;
  });
}
