import { z } from 'zod';

/** An amount as typed in a form, "4.99", turned into a number above zero. */
export const moneyText = z
  .string()
  .trim()
  .regex(/^\d{1,8}(\.\d{1,2})?$/, 'Enter an amount such as 4.99.')
  .transform(Number)
  .refine((amount) => amount > 0, 'Enter an amount above zero.');
