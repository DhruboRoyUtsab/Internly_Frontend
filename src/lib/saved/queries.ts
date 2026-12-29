import 'server-only';
import { getOwnList, orNull, type ListQuery } from '@/lib/api/lists';
import { serverApi } from '@/lib/api/server';
import type { AlertPreferences, SavedInternship, SavedSearch } from './types';

export const listSavedInternships = ({ page, limit }: ListQuery) =>
  getOwnList<SavedInternship>('/saved-internships', { page, limit });

export const listSavedSearches = ({ page, limit }: ListQuery) =>
  getOwnList<SavedSearch>('/saved-searches', { page, limit });

/** Null when an admin deleted the student's profile, which the preferences belong to. */
export const getAlertPreferences = () => orNull(serverApi<AlertPreferences>('/alert-preferences'));
