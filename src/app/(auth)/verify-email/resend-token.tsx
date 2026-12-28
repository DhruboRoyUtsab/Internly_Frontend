'use client';

import { useState, useTransition } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { Mail } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { LinkRow, textLink } from '@/components/auth/auth-shell';
import { FormAlert } from '@/components/auth/form-parts';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/field';
import { api } from '@/lib/api/client';
import { applyServerError } from '@/lib/forms';
import { emailSchema, type EmailValues } from '@/lib/validation/auth';

/** The API answers with a sentence that does not reveal whether the account exists. */
async function resend(email: string) {
  const message = await api<string>('/auth/resend-verification', {
    method: 'POST',
    body: { email },
  });
  toast.success(message);
}

/** Sends at once when the email is known; otherwise asks for it first. */
export function ResendToken({ email }: { email?: string }) {
  const [asking, setAsking] = useState(false);
  const [isPending, startTransition] = useTransition();

  if (asking && !email) return <ResendForm />;

  return (
    <LinkRow text="No email yet?">
      <button
        type="button"
        disabled={isPending}
        className={textLink}
        onClick={() => {
          if (!email) return setAsking(true);
          startTransition(async () => {
            try {
              await resend(email);
            } catch {
              toast.error('Could not send a new token. Please try again.');
            }
          });
        }}
      >
        {isPending ? 'Sending…' : 'Send a new token'}
      </button>
    </LinkRow>
  );
}

function ResendForm() {
  const form = useForm<EmailValues>({
    resolver: zodResolver(emailSchema),
    defaultValues: { email: '' },
  });
  const { errors, isSubmitting } = form.formState;

  const submit = form.handleSubmit(async (values) => {
    try {
      await resend(values.email);
    } catch (error) {
      applyServerError(form, error);
    }
  });

  return (
    <form
      method="post"
      noValidate
      onSubmit={submit}
      className="flex flex-col gap-4 border-t border-line pt-6"
    >
      <FormAlert message={errors.root?.server?.message} />
      <Input
        label="Account email"
        type="email"
        icon={Mail}
        autoComplete="email"
        autoFocus
        readOnly={isSubmitting}
        error={errors.email?.message}
        {...form.register('email')}
      />
      <Button type="submit" variant="secondary" loading={isSubmitting}>
        {isSubmitting ? 'Sending…' : 'Send a new token'}
      </Button>
    </form>
  );
}
