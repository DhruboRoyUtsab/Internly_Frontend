import { z } from 'zod';
import { webUrl } from '@/lib/student/profile';

// Same limits as the back end's create-student-profile.dto.ts.
// An emptied field is sent as null, which clears it; a missing one would be left as it was.

const tooLong = (max: number) => `Use ${max} characters or fewer.`;

const text = (max: number) =>
  z
    .string()
    .trim()
    .max(max, tooLong(max))
    .transform((value) => value || null);

const year = z.string().transform((value) => (value ? Number(value) : null));

const tags = z
  .array(z.string())
  .refine((list) => list.join(', ').length <= 500, 'Use 500 characters or fewer in total.')
  .transform((list) => list.join(', ') || null);

export const profileSchema = z.object({
  institution: text(150),
  degreeProgram: text(100),
  department: text(100),
  studyYear: year,
  graduationYear: year,
  skills: tags,
  interests: tags,
  portfolioUrl: z
    .string()
    .trim()
    .refine((value) => !value || webUrl(value), 'Enter a web address, like github.com/yourname.')
    .transform((value) => webUrl(value))
    .refine((value) => !value || value.length <= 255, tooLong(255)),
});

export type ProfileInput = z.input<typeof profileSchema>;
export type ProfileValues = z.output<typeof profileSchema>;
