'use client';

import { useRouter } from 'next/navigation';
import { zodResolver } from '@hookform/resolvers/zod';
import { Mail } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { FormAlert, SubmitButton } from '@/components/auth/form-parts';
import { Input } from '@/components/ui/field';
import { api } from '@/lib/api/client';
import { applyServerError } from '@/lib/forms';
import { emailSchema, type EmailValues } from '@/lib/validation/auth';

export function ForgotPasswordForm() {
  const router = useRouter();
  const form = useForm<EmailValues>({
    resolver: zodResolver(emailSchema),
    defaultValues: { email: '' },
  });
  const { errors, isSubmitting, isSubmitSuccessful } = form.formState;
  const pending = isSubmitting || isSubmitSuccessful;

  const submit = form.handleSubmit(async (values) => {
    try {
      await api('/auth/forgot-password', { method: 'POST', body: values });
      router.push('/reset-password?sent=1');
    } catch (error) {
      applyServerError(form, error);
    }
  });

  return (
    <form method="post" noValidate onSubmit={submit} className="flex flex-col gap-6">
      <FormAlert message={errors.root?.server?.message} />
      <Input
        label="Email"
        type="email"
        icon={Mail}
        autoComplete="email"
        placeholder="you@university.edu"
        readOnly={pending}
        error={errors.email?.message}
        {...form.register('email')}
      />
      <SubmitButton pending={pending} pendingText="Sending…">
        Send reset token
      </SubmitButton>
    </form>
  );
}
