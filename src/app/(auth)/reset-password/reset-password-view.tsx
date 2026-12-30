'use client';

import { Suspense, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowRight, CircleCheck, KeyRound, Lock } from 'lucide-react';
import { useForm, useWatch } from 'react-hook-form';
import { AuthHeading, AuthShell, LinkRow, SignInRow, textLink } from '@/components/auth/auth-shell';
import { FormAlert, SubmitButton } from '@/components/auth/form-parts';
import { PasswordRules } from '@/components/auth/password-rules';
import { buttonStyles } from '@/components/ui/button';
import { Alert } from '@/components/ui/display';
import { Input } from '@/components/ui/field';
import { api } from '@/lib/api/client';
import { ApiError } from '@/lib/api/envelope';
import { applyServerError } from '@/lib/forms';
import { resetPasswordSchema, type ResetPasswordValues } from '@/lib/validation/auth';

export function ResetPasswordView() {
  const [done, setDone] = useState(false);

  if (done) {
    return (
      <AuthShell panel="security">
        <AuthHeading icon={CircleCheck} tone="success" title="Password updated">
          Use your new password the next time you sign in.
        </AuthHeading>
        <Link href="/login" className={buttonStyles()}>
          Back to sign in
          <ArrowRight aria-hidden />
        </Link>
      </AuthShell>
    );
  }

  return (
    <AuthShell panel="security">
      <Suspense>
        <SentAlert />
      </Suspense>
      <AuthHeading title="Set a new password">
        Paste the token, then choose a new password.
      </AuthHeading>
      <ResetPasswordForm onDone={() => setDone(true)} />
      <div className="flex flex-col gap-2">
        <LinkRow text="No token?">
          <Link href="/forgot-password" className={textLink}>
            Send a new one
          </Link>
        </LinkRow>
        <SignInRow text="Remembered it?" />
      </div>
    </AuthShell>
  );
}

/** Only after the "forgot password" form, which links here with ?sent=1. */
function SentAlert() {
  if (!useSearchParams().has('sent')) return null;
  return (
    <Alert title="Check your email">
      If that account exists, a reset token is on its way. It expires in 1 hour.
    </Alert>
  );
}

function ResetPasswordForm({ onDone }: { onDone: () => void }) {
  const form = useForm<ResetPasswordValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { token: '', password: '' },
  });
  const password = useWatch({ control: form.control, name: 'password' });
  const { errors, isSubmitting } = form.formState;

  const submit = form.handleSubmit(async (values) => {
    try {
      await api('/auth/reset-password', { method: 'POST', body: values });
      onDone();
    } catch (error) {
      // "Invalid or Expired Token!" or "Reset Token has Expired!"
      if (error instanceof ApiError && error.status === 400 && /token/i.test(error.message)) {
        form.setError(
          'token',
          { type: 'server', message: 'This token is wrong or has expired. Send a new one.' },
          { shouldFocus: true },
        );
      } else {
        applyServerError(form, error);
      }
    }
  });

  return (
    <form method="post" noValidate onSubmit={submit} className="flex flex-col gap-6">
      <FormAlert message={errors.root?.server?.message} />
      <div className="flex flex-col gap-5">
        <Input
          label="Reset token"
          icon={KeyRound}
          autoComplete="off"
          spellCheck={false}
          placeholder="Paste the token from the email"
          readOnly={isSubmitting}
          error={errors.token?.message}
          {...form.register('token')}
        />
        <Input
          label="New password"
          type="password"
          icon={Lock}
          autoComplete="new-password"
          readOnly={isSubmitting}
          error={errors.password?.message}
          {...form.register('password')}
        />
        <PasswordRules value={password} />
      </div>
      <SubmitButton pending={isSubmitting} pendingText="Saving…">
        Reset password
      </SubmitButton>
    </form>
  );
}
