import 'server-only';
import { ApiError, type PageMeta } from '@/lib/api/envelope';
import { serverApi } from '@/lib/api/server';
import type { Application, PublicInternship, StatusChange } from './types';

/** Null when it does not exist, is not the user's, or the id in the URL is not an id. */
async function orNull<T>(request: Promise<T>): Promise<T | null> {
  try {
    return await request;
  } catch (error) {
    if (error instanceof ApiError && [400, 403, 404].includes(error.status)) return null;
    throw error;
  }
}

export async function getInternship(id: string): Promise<PublicInternship | null> {
  const result = await orNull(
    serverApi<{ internship: PublicInternship }>(`/public/internships/${encodeURIComponent(id)}`),
  );
  return result && result.internship;
}

export async function listMyApplications(query: {
  page: number;
  limit: number;
  status?: string;
}): Promise<{ items: Application[]; meta: PageMeta }> {
  const params = new URLSearchParams({ page: String(query.page), limit: String(query.limit) });
  if (query.status) params.set('status', query.status);
  const result = await orNull(
    serverApi<{ items: Application[] } & PageMeta>(`/applications/me?${params}`),
  );
  // 403: an admin deleted the student's profile, and the applications belong to it.
  if (!result) return { items: [], meta: { page: 1, limit: query.limit, total: 0, totalPages: 0 } };
  const { items, ...meta } = result;
  return { items, meta };
}

export async function getApplication(id: string) {
  const path = `/applications/${encodeURIComponent(id)}` as const;
  const [application, history] = await Promise.all([
    orNull(serverApi<Application>(path)),
    orNull(serverApi<StatusChange[]>(`${path}/history`)),
  ]);
  return application && { application, history: history ?? [] };
}

// The API has no lookup for one internship, so these read the newest 100. Beyond that the
// API still refuses a second application or save with 409.

export async function findMyApplication(internshipId: string): Promise<Application | undefined> {
  const { items } = await listMyApplications({ page: 1, limit: 100 });
  return items.find((application) => application.internshipId === internshipId);
}

export async function isSaved(internshipId: string): Promise<boolean> {
  const saved = await orNull(
    serverApi<{ items: { internshipId: string }[] }>('/saved-internships?limit=100'),
  );
  return !!saved?.items.some((item) => item.internshipId === internshipId);
}
