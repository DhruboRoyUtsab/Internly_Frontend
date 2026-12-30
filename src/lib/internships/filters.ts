import { z } from 'zod';

// Read from the URL, which anyone can edit. Limits are those of the API's query DTO.
const text = z.string().trim().max(100).catch('');

export const browseFilters = z.object({
  search: text,
  location: text,
  workMode: z.enum(['', 'ONSITE', 'HYBRID', 'REMOTE']).catch(''),
  sortBy: z.enum(['', 'DEADLINE']).catch(''),
  page: z.coerce.number().int().min(1).max(100_000).catch(1),
});

export type BrowseFilters = z.infer<typeof browseFilters>;

export const BROWSE_PAGE_SIZE = 6;
