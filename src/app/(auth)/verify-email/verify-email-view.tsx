'use client';

import { useState } from 'react';
import Link from 'next/link';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowRight, CircleCheck, KeyRound, Mail } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { AuthHeading, AuthShell, SignInRow } from '@/components/auth/auth-shell';
import { FormAlert, SubmitButton } from '@/components/auth/form-parts';
import { useSession } from '@/components/session-provider';
import { buttonStyles } from '@/components/ui/button';
import { Alert } from '@/components/ui/display';
import { Input } from '@/components/ui/field';
import { api } from '@/lib/api/client';
import { ApiError } from '@/lib/api/envelope';
import type { User } from '@/lib/auth/types';
import { applyServerError } from '@/lib/forms';
import { verifyEmailSchema, type VerifyEmailValues } from '@/lib/validation/auth';
import { ResendToken } from './resend-token';

export function VerifyEmailView() {
  const { user, refresh } = useSession();
  const [confirmed, setConfirmed] = useState<string | null>(null);
  const verifiedEmail = confirmed ?? (user?.emailVerified ? user.email : null);

  if (verifiedEmail) {
    // The token may belong to another account than the signed-in one.
    return <Verified email={verifiedEmail} user={user?.email === verifiedEmail ? user : null} />;
  }

  return (
    <AuthShell panel="security">
      <AuthHeading icon={Mail} title="Check your inbox">
        {user
          ? `We sent a verification token to ${user.email}. It works for 7 days.`
          : 'Paste the verification token we emailed you. It works for 7 days.'}
      </AuthHeading>
      <VerifyForm
        onVerified={(email) => {
          setConfirmed(email);
          refresh().catch(() => undefined);
        }}
      />
      <div className="flex flex-col gap-2">
        <ResendToken email={user?.email} />
        <SignInRow text="Already verified?" />
      </div>
    </AuthShell>
  );
}

function VerifyForm({ onVerified }: { onVerified: (email: string) => void }) {
  const form = useForm<VerifyEmailValues>({
    resolver: zodResolver(verifyEmailSchema),
    defaultValues: { token: '' },
  });
  const { errors, isSubmitting } = form.formState;
  const serverError = errors.root?.server;
  const badToken = serverError?.type === 'expired' || serverError?.type === 'invalid';

  const submit = form.handleSubmit(async (values) => {
    try {
      const { email } = await api<{ email: string }>('/auth/verify-email', {
        method: 'POST',
        body: values,
      });
      onVerified(email);
    } catch (error) {
      if (error instanceof ApiError && error.status === 400) {
        const expired = /has expired/i.test(error.message);
        form.setError('root.server', { type: expired ? 'expired' : 'invalid' });
      } else {
        applyServerError(form, error);
      }
    }
  });

  return (
    <form method="post" noValidate onSubmit={submit} className="flex flex-col gap-6">
      {serverError?.type === 'expired' && (
        <Alert tone="warning" title="This token has expired">
          Send a new one and use the latest email.
        </Alert>
      )}
      {serverError?.type === 'invalid' && (
        <Alert tone="danger" title="This token does not work">
          Copy the whole token from the latest email, or send a new one.
        </Alert>
      )}
      <FormAlert message={serverError?.message} />
      <Input
        label="Verification token"
        icon={KeyRound}
        autoComplete="off"
        spellCheck={false}
        placeholder="Paste the token from the email"
        readOnly={isSubmitting}
        invalid={badToken}
        error={errors.token?.message}
        {...form.register('token')}
      />
      <SubmitButton pending={isSubmitting} pendingText="Verifying…">
        Verify email
      </SubmitButton>
    </form>
  );
}

function nextSteps(user: User | null) {
  switch (user?.role) {
    case 'STUDENT':
      return {
        text: 'Next, fill in your profile and submit your student document.',
        main: { label: 'Complete my profile', href: '/student/profile' },
        other: { label: 'Go to internships', href: '/internships' },
      };
    case 'RECRUITER':
      return {
        text: 'You can post your first internship now.',
        main: { label: 'Go to my internships', href: '/recruiter/internships' },
        other: { label: 'Edit my profile', href: '/recruiter/profile' },
      };
    default:
      return {
        text: 'You can sign in now.',
        main: { label: 'Sign in', href: '/login' },
        other: { label: 'Go to internships', href: '/internships' },
      };
  }
}

function Verified({ email, user }: { email: string; user: User | null }) {
  const { text, main, other } = nextSteps(user);
  return (
    <AuthShell panel="security">
      <AuthHeading icon={CircleCheck} tone="success" title="Email verified">
        {email} is confirmed. {text}
      </AuthHeading>
      <div className="flex flex-col gap-3">
        <Link href={main.href} className={buttonStyles()}>
          {main.label}
          <ArrowRight aria-hidden />
        </Link>
        <Link href={other.href} className={buttonStyles({ variant: 'secondary' })}>
          {other.label}
        </Link>
      </div>
    </AuthShell>
  );
}
