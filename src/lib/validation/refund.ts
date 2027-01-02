import { z } from 'zod';
import { moneyText } from './money';

/** `left` is what was not refunded yet. */
export const refundSchema = (left: number) =>
  z.object({
    amount: moneyText.refine((amount) => amount <= left, {
      message: `Use ${left.toFixed(2)} or less.`,
    }),
    reason: z.string().trim().max(500, 'Use 500 characters or fewer.'),
  });

export type RefundInput = z.input<ReturnType<typeof refundSchema>>;
export type RefundValues = z.output<ReturnType<typeof refundSchema>>;
