'use client';

import { useRouter } from 'next/navigation';
import { zodResolver } from '@hookform/resolvers/zod';
import { Lock, Mail, User } from 'lucide-react';
import { useForm, useWatch } from 'react-hook-form';
import { FormAlert, SubmitButton } from '@/components/auth/form-parts';
import { PasswordRules } from '@/components/auth/password-rules';
import { useSession } from '@/components/session-provider';
import { Input } from '@/components/ui/field';
import { ApiError } from '@/lib/api/envelope';
import { applyServerError } from '@/lib/forms';
import { registerSchema, type RegisterValues } from '@/lib/validation/auth';
import { register as createAccount } from '../actions';

export function RegisterForm({ role }: { role: 'student' | 'recruiter' }) {
  const router = useRouter();
  const { refresh } = useSession();
  const form = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: { fullName: '', email: '', password: '' },
  });
  const password = useWatch({ control: form.control, name: 'password' });
  const { errors, isSubmitting, isSubmitSuccessful } = form.formState;
  const pending = isSubmitting || isSubmitSuccessful;

  const submit = form.handleSubmit(async (values) => {
    try {
      const result = await createAccount(role, values);
      if (result.ok) {
        await refresh().catch(() => undefined);
        router.push('/verify-email');
      } else if (result.status === 409) {
        form.setError(
          'email',
          { type: 'server', message: 'This email already has an account. Sign in instead.' },
          { shouldFocus: true },
        );
      } else {
        applyServerError(form, new ApiError(result.status, result.messages));
      }
    } catch (error) {
      applyServerError(form, error);
    }
  });

  return (
    <form method="post" noValidate onSubmit={submit} className="flex flex-col gap-6">
      <FormAlert message={errors.root?.server?.message} />
      <div className="flex flex-col gap-5">
        <Input
          label="Full name"
          icon={User}
          autoComplete="name"
          readOnly={pending}
          error={errors.fullName?.message}
          {...form.register('fullName')}
        />
        <Input
          label={role === 'student' ? 'Email' : 'Work email'}
          type="email"
          icon={Mail}
          autoComplete="email"
          readOnly={pending}
          error={errors.email?.message}
          {...form.register('email')}
        />
        <Input
          label="Password"
          type="password"
          icon={Lock}
          autoComplete="new-password"
          readOnly={pending}
          error={errors.password?.message}
          {...form.register('password')}
        />
        <PasswordRules value={password} />
      </div>
      <SubmitButton pending={pending} pendingText="Creating account…">
        Create account
      </SubmitButton>
    </form>
  );
}
