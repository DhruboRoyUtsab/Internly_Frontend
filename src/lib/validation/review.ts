import { z } from 'zod';

/** Same limits as review-student-verification.dto.ts. A rejection also needs a reason. */
export const reviewSchema = z
  .object({
    status: z.enum(['APPROVED', 'REJECTED']),
    adminNote: z.string().trim().max(255, 'Use 255 characters or fewer.'),
  })
  .refine(({ status, adminNote }) => status === 'APPROVED' || adminNote !== '', {
    path: ['adminNote'],
    message: 'Tell the student why, so they can send a better document.',
  });

export type ReviewValues = z.infer<typeof reviewSchema>;
