import { z } from 'zod';
import { isCalendarDate } from '@/lib/internships/dates';

// Same limits as the back end's create.internship.dto.ts.
// An emptied optional field is sent as null, which clears it.

const between = (label: string, min: number, max: number) =>
  z
    .string()
    .trim()
    .min(min, `${label} must be at least ${min} characters.`)
    .max(max, `Use ${max} characters or fewer.`);

const optional = (max: number) =>
  z
    .string()
    .trim()
    .max(max, `Use ${max} characters or fewer.`)
    .transform((value) => value || null);

export const internshipSchema = z.object({
  title: between('Title', 5, 150),
  companyName: between('Company name', 2, 150),
  description: between('Description', 20, 5000),
  workMode: z.enum(['ONSITE', 'HYBRID', 'REMOTE']),
  location: optional(100),
  duration: optional(50),
  stipend: z
    .string()
    .trim()
    .refine((value) => !value || /^\d+(\.\d{1,2})?$/.test(value), 'Enter an amount, like 15000.')
    .refine((value) => Number(value) <= 1_000_000, 'Stipend cannot be more than 1,000,000.')
    .transform((value) => (value ? Number(value) : null)),
  openings: z
    .string()
    .trim()
    .regex(/^\d+$/, 'Enter a whole number.')
    .transform(Number)
    .pipe(
      z
        .number()
        .min(1, 'Openings must be at least 1.')
        .max(1000, 'Openings cannot be more than 1,000.'),
    ),
  skills: z
    .array(z.string())
    .refine((list) => list.join(', ').length <= 1000, 'Use 1000 characters or fewer in total.')
    .transform((list) => list.join(', ') || null),
  visibility: z.enum(['STANDARD', 'PREMIUM_EXCLUSIVE']),
  deadline: z.string().refine(isCalendarDate, 'Enter a valid date.'),
  status: z.enum(['ACTIVE', 'INACTIVE']),
});

export type InternshipInput = z.input<typeof internshipSchema>;
export type InternshipValues = z.output<typeof internshipSchema>;
