'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { zodResolver } from '@hookform/resolvers/zod';
import { Lock, Mail } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { textLink } from '@/components/auth/auth-shell';
import { FormAlert, SubmitButton } from '@/components/auth/form-parts';
import { useSession } from '@/components/session-provider';
import { Alert } from '@/components/ui/display';
import { Input } from '@/components/ui/field';
import { ApiError } from '@/lib/api/envelope';
import { landingPath } from '@/lib/auth/landing';
import { applyServerError } from '@/lib/forms';
import { loginSchema, type LoginValues } from '@/lib/validation/auth';
import { login } from '../actions';

/** Page the user was sent here from. Read on demand, so this page can stay static. */
const nextParam = () => new URLSearchParams(window.location.search).get('next');

export function LoginForm() {
  const router = useRouter();
  const { user, refresh } = useSession();
  const form = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });
  const { errors, isSubmitting, isSubmitSuccessful } = form.formState;
  const pending = isSubmitting || isSubmitSuccessful;
  const serverError = errors.root?.server;
  const wrongCredentials = serverError?.type === '401';

  // Someone who is already signed in has no use for this page.
  useEffect(() => {
    if (user) router.replace(landingPath(user.role, nextParam()));
  }, [user, router]);

  const submit = form.handleSubmit(async (values) => {
    try {
      const result = await login(values, nextParam());
      if (result.ok) {
        await refresh().catch(() => undefined);
        router.replace(result.path);
      } else if (result.status === 401 || result.status === 403) {
        form.setError('root.server', { type: String(result.status) });
      } else {
        applyServerError(form, new ApiError(result.status, result.messages));
      }
    } catch (error) {
      applyServerError(form, error);
    }
  });

  return (
    <form method="post" noValidate onSubmit={submit} className="flex flex-col gap-6">
      {wrongCredentials && (
        <Alert tone="danger" title="Invalid email or password">
          Check both fields and try again.
        </Alert>
      )}
      {serverError?.type === '403' && (
        <Alert tone="danger" title="This account has been suspended">
          Contact support to get access back.
        </Alert>
      )}
      <FormAlert message={serverError?.message} />

      <div className="flex flex-col gap-5">
        <Input
          label="Email"
          type="email"
          icon={Mail}
          autoComplete="email"
          placeholder="you@university.edu"
          readOnly={pending}
          invalid={wrongCredentials}
          error={errors.email?.message}
          {...form.register('email')}
        />
        <div className="flex flex-col gap-2">
          <Input
            label="Password"
            type="password"
            icon={Lock}
            autoComplete="current-password"
            placeholder="Enter your password"
            readOnly={pending}
            invalid={wrongCredentials}
            error={errors.password?.message}
            {...form.register('password')}
          />
          <Link href="/forgot-password" className={`${textLink} self-end text-body-s`}>
            Forgot password?
          </Link>
        </div>
      </div>
      <SubmitButton pending={pending} pendingText="Signing in…">
        Sign in
      </SubmitButton>
    </form>
  );
}
