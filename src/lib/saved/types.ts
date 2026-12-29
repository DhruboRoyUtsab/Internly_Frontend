import type { InternshipSummary, WorkMode } from '@/lib/applications/types';

export interface SavedInternship {
  id: string;
  internshipId: string;
  savedAt: string;
  /** Null once the internship was deleted. */
  internship: InternshipSummary | null;
}

/** The filters of `GET /public/internships`. */
export interface SearchFilters {
  search?: string;
  location?: string;
  workMode?: WorkMode;
  sortBy?: 'NEWEST' | 'DEADLINE';
}

export interface SavedSearch {
  id: string;
  name: string;
  filters: SearchFilters;
  alertEnabled: boolean;
}

/** `GET /alert-preferences` */
export interface AlertPreferences {
  emailEnabled: boolean;
  inAppEnabled: boolean;
  applicationUpdates: boolean;
  internshipAlerts: boolean;
  marketingEmails: boolean;
}
