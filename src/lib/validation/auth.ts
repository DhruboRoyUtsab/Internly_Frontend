import { z } from 'zod';

// Same rules as the DTOs in the back end's src/auth/dto.

/** Shown as a checklist under every "new password" field. */
export const passwordRules = [
  { label: '8 characters or more', test: (value: string) => value.length >= 8 },
  { label: 'One uppercase letter', test: (value: string) => /[A-Z]/.test(value) },
  { label: 'One lowercase letter', test: (value: string) => /[a-z]/.test(value) },
  { label: 'One number', test: (value: string) => /\d/.test(value) },
];

const email = z.string().trim().pipe(z.email('Enter a valid email address.'));

export const newPassword = z
  .string()
  .refine(
    (value) => passwordRules.every((rule) => rule.test(value)),
    'Password does not meet the rules below.',
  );

const token = (name: string) => z.string().trim().min(1, `Paste the ${name} from the email.`);

export const loginSchema = z.object({
  email,
  // LoginDto applies the password rules too. A password that breaks them was never
  // accepted at sign-up, so it can only be a typing mistake.
  password: z
    .string()
    .min(1, 'Enter your password.')
    .refine(
      (value) => value === '' || passwordRules.every((rule) => rule.test(value)),
      'Check your password. It has 8 or more characters, with uppercase, lowercase and a number.',
    ),
});

export const registerSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(1, 'Enter your full name.')
    .max(100, 'Use 100 characters or fewer.'),
  email,
  password: newPassword,
});

export const emailSchema = z.object({ email });
export const verifyEmailSchema = z.object({ token: token('token') });
export const resetPasswordSchema = z.object({ token: token('reset token'), password: newPassword });

export const changePasswordSchema = z.object({
  currentPassword: z
    .string()
    .min(1, 'Enter your current password.')
    // The API answers 400 to anything shorter, and no account has such a password.
    .refine((value) => value === '' || value.length >= 8, 'This password is not correct.'),
  newPassword,
});

export type ChangePasswordValues = z.infer<typeof changePasswordSchema>;
export type LoginValues = z.infer<typeof loginSchema>;
export type RegisterValues = z.infer<typeof registerSchema>;
export type EmailValues = z.infer<typeof emailSchema>;
export type VerifyEmailValues = z.infer<typeof verifyEmailSchema>;
export type ResetPasswordValues = z.infer<typeof resetPasswordSchema>;
