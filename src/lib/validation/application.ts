import { z } from 'zod';
import { MAX_FILE_BYTES, startsWithAny } from './document';

// Same rules as the back end's create-application.dto.ts and resume-file.ts.

export const RESUME_ACCEPT = 'application/pdf,.pdf';
export const RESUME_RULES = 'PDF only, up to 5 MB';

const PDF = [0x25, 0x50, 0x44, 0x46, 0x2d]; // %PDF-

/** Reads the file, so it only works with the async parse methods; zodResolver uses them. */
export const applicationSchema = z.object({
  coverLetterText: z.string().trim().min(1, 'Write a cover letter before you send.'),
  resume: z
    .file()
    .min(1, { error: 'This file is empty.', abort: true })
    .max(MAX_FILE_BYTES, { error: 'This file is larger than 5 MB.', abort: true })
    .refine((file) => startsWithAny(file, [PDF]), 'This is not a PDF file.')
    .nullable(),
});

/** Same limit as update-application-status.dto.ts. */
export const statusSchema = z.object({
  status: z.enum(['UNDER_REVIEW', 'SHORTLISTED', 'OFFERED', 'REJECTED']),
  note: z.string().trim().max(500, 'Use 500 characters or fewer.'),
});

export type StatusValues = z.infer<typeof statusSchema>;
export type ApplicationValues = z.infer<typeof applicationSchema>;
