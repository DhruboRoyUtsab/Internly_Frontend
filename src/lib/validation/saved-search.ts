import { z } from 'zod';

const filter = z.string().trim().max(100, 'Use 100 characters or fewer.');

/** Same limits as create-saved-search.dto.ts. "" means the filter is not used. */
export const savedSearchSchema = z.object({
  name: z.string().trim().min(1, 'Enter a name.').max(100, 'Use 100 characters or fewer.'),
  search: filter,
  location: filter,
  workMode: z.enum(['', 'ONSITE', 'REMOTE', 'HYBRID']),
  sortBy: z.enum(['NEWEST', 'DEADLINE']),
  alertEnabled: z.boolean(),
});

export type SavedSearchValues = z.infer<typeof savedSearchSchema>;
