import { z } from 'zod';
import { moneyText } from './money';

/** Same limits as create-plan.dto.ts and the premium_plans table. */
export const planSchema = z.object({
  name: z.string().trim().min(1, 'Enter a name.').max(100, 'Use 100 characters or fewer.'),
  description: z.string().trim(),
  price: moneyText,
  currency: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^[A-Z]{3}$/, 'Use a three-letter code such as USD.'),
});

export type PlanInput = z.input<typeof planSchema>;
export type PlanValues = z.output<typeof planSchema>;
