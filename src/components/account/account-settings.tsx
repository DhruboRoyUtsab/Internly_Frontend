'use client';

import { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { Lock } from 'lucide-react';
import { useForm, useWatch } from 'react-hook-form';
import { FormAlert } from '@/components/auth/form-parts';
import { PasswordRules } from '@/components/auth/password-rules';
import { Button } from '@/components/ui/button';
import { Alert, Badge, Card, Detail } from '@/components/ui/display';
import { Input } from '@/components/ui/field';
import { api } from '@/lib/api/client';
import { ApiError } from '@/lib/api/envelope';
import type { User } from '@/lib/auth/types';
import { formatDate } from '@/lib/format';
import { applyServerError } from '@/lib/forms';
import { changePasswordSchema, type ChangePasswordValues } from '@/lib/validation/auth';

const roleNames = { STUDENT: 'Student', RECRUITER: 'Recruiter', ADMIN: 'Admin' };

/** On phones the alert sits above the form that was just sent, out of view. */
const reveal = (node: HTMLElement | null) => node?.scrollIntoView({ block: 'center' });

/** Account details and the change-password form. The same for every role. */
export function AccountSettings({ user }: { user: User }) {
  const [updated, setUpdated] = useState(false);
  return (
    <>
      {updated && (
        <div ref={reveal}>
          <Alert tone="success" title="Password updated">
            Use your new password the next time you sign in. Your other devices were signed out.
          </Alert>
        </div>
      )}
      <Card className="flex flex-col gap-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-h3">Account</h2>
          <Badge tone={user.emailVerified ? 'success' : 'warning'} dot>
            {user.emailVerified ? 'Email verified' : 'Email not verified'}
          </Badge>
        </div>
        <dl className="grid gap-5 sm:grid-cols-2">
          <Detail label="Full name">{user.fullName}</Detail>
          <Detail label="Email">{user.email}</Detail>
          <Detail label="Role">{roleNames[user.role]}</Detail>
          <Detail label="Member since">{formatDate(user.createdAt)}</Detail>
        </dl>
      </Card>
      <ChangePassword onSend={() => setUpdated(false)} onDone={() => setUpdated(true)} />
    </>
  );
}

function ChangePassword({ onSend, onDone }: { onSend: () => void; onDone: () => void }) {
  const form = useForm<ChangePasswordValues>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: { currentPassword: '', newPassword: '' },
  });
  const newPassword = useWatch({ control: form.control, name: 'newPassword' });
  const { errors, isSubmitting } = form.formState;

  const submit = form.handleSubmit(async (values) => {
    onSend();
    try {
      await api('/auth/change-password', { method: 'POST', body: values });
      form.reset();
      onDone();
    } catch (error) {
      if (error instanceof ApiError && /current password is incorrect/i.test(error.message)) {
        form.setError(
          'currentPassword',
          { type: 'server', message: 'This password is not correct.' },
          { shouldFocus: true },
        );
      } else {
        applyServerError(form, error);
      }
    }
  });

  return (
    <Card>
      <form method="post" noValidate onSubmit={submit} className="flex flex-col gap-5">
        <div className="flex flex-col gap-1">
          <h2 className="text-h3">Change password</h2>
          <p className="text-body-s text-caption">
            You need your current password to set a new one.
          </p>
        </div>
        <FormAlert message={errors.root?.server?.message} />
        <Input
          label="Current password"
          type="password"
          icon={Lock}
          autoComplete="current-password"
          placeholder="Enter your current password"
          readOnly={isSubmitting}
          error={errors.currentPassword?.message}
          {...form.register('currentPassword')}
        />
        <Input
          label="New password"
          type="password"
          icon={Lock}
          autoComplete="new-password"
          placeholder="Enter a new password"
          readOnly={isSubmitting}
          error={errors.newPassword?.message}
          {...form.register('newPassword')}
        />
        <PasswordRules value={newPassword} />
        <Button type="submit" loading={isSubmitting} className="self-start">
          {isSubmitting ? 'Saving…' : 'Update password'}
        </Button>
      </form>
    </Card>
  );
}
