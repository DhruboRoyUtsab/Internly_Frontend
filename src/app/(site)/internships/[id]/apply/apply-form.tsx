'use client';

import { useState, useTransition } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowRight, Pencil } from 'lucide-react';
import { Controller, useForm } from 'react-hook-form';
import { Button, buttonStyles } from '@/components/ui/button';
import { Alert, Avatar, Card } from '@/components/ui/display';
import { Textarea } from '@/components/ui/field';
import { FileInput } from '@/components/ui/file-input';
import { api } from '@/lib/api/client';
import { sendProblem, type SendProblem } from '@/lib/applications/apply';
import {
  RESUME_ACCEPT,
  RESUME_RULES,
  applicationSchema,
  type ApplicationValues,
} from '@/lib/validation/application';

/** The send button is at the bottom of a long form, so bring the alert into view. */
const reveal = (node: HTMLElement | null) => node?.scrollIntoView({ block: 'center' });

export function ApplyForm({
  internshipId,
  name,
  studies,
}: {
  internshipId: string;
  name: string;
  studies: string;
}) {
  const router = useRouter();
  const [isLeaving, startLeaving] = useTransition();
  const [problem, setProblem] = useState<Exclude<SendProblem, { resume: string }>>();
  const form = useForm<ApplicationValues>({
    resolver: zodResolver(applicationSchema),
    defaultValues: { coverLetterText: '', resume: null },
  });
  const { errors, isSubmitting } = form.formState;
  const busy = isSubmitting || isLeaving;

  const submit = form.handleSubmit(async ({ coverLetterText, resume }) => {
    setProblem(undefined);
    const body = new FormData();
    body.append('coverLetterText', coverLetterText);
    if (resume) body.append('resume', resume);
    let sent: { id: string };
    try {
      sent = await api(`/internships/${internshipId}/applications`, { method: 'POST', body });
    } catch (error) {
      const result = sendProblem(error);
      if ('resume' in result) form.setError('resume', { type: 'server', message: result.resume });
      else setProblem(result);
      return;
    }
    // Replaced, so that Back does not return to a form that cannot be sent again.
    startLeaving(() => router.replace(`/student/applications?sent=${sent.id}`));
  });

  return (
    <form method="post" noValidate onSubmit={submit} className="flex flex-col gap-5">
      {problem && (
        <div ref={reveal}>
          <Alert tone="danger" title={problem.title}>
            <p>{problem.text}</p>
            {problem.link && (
              <Link href={problem.link.href} className="font-semibold text-ink underline">
                {problem.link.label}
              </Link>
            )}
          </Alert>
        </div>
      )}

      <Card className="flex flex-col gap-5">
        <CardTitle title="Cover letter" text="Tell the recruiter why you fit this role." />
        <Textarea
          label="Your letter"
          placeholder="Write about your projects, skills and why you want this role"
          hint="Required."
          rows={8}
          required
          readOnly={busy}
          className="read-only:bg-page read-only:text-caption"
          error={errors.coverLetterText?.message}
          {...form.register('coverLetterText')}
        />
      </Card>

      <Card className="flex flex-col gap-5">
        <CardTitle title="Resume" text="Add a PDF so the recruiter can read your experience." />
        <Controller
          control={form.control}
          name="resume"
          render={({ field: { value } }) => (
            // A refused file stays visible until it is removed or replaced. Otherwise the
            // application could go out without the resume, and it can only be sent once.
            <FileInput
              label="Resume (optional)"
              accept={RESUME_ACCEPT}
              rules={RESUME_RULES}
              file={value}
              onChange={(file) => form.setValue('resume', file, { shouldValidate: true })}
              error={errors.resume?.message}
              disabled={busy}
            />
          )}
        />
      </Card>

      <Card className="flex flex-col gap-5">
        <CardTitle
          title="What the recruiter sees"
          text="Your profile is sent with the letter and resume."
        />
        <div className="flex flex-wrap items-center gap-4 sm:flex-nowrap">
          <Avatar name={name} size="m" />
          <div className="min-w-0 flex-1 text-body-s">
            <p className="font-semibold wrap-break-word">{name}</p>
            <p className="wrap-break-word text-caption">{studies}</p>
          </div>
          {/* In a new tab, so the letter written so far is not lost. */}
          <a
            href="/student/profile/edit"
            target="_blank"
            className={buttonStyles({
              variant: 'secondary',
              size: 'm',
              className: 'w-full sm:w-auto',
            })}
          >
            Edit profile
            <Pencil aria-hidden />
            <span className="sr-only">in a new tab</span>
          </a>
        </div>
      </Card>

      <div className="flex justify-end gap-3">
        <Link
          href={`/internships/${internshipId}`}
          className={buttonStyles({ variant: 'secondary' })}
        >
          Cancel
        </Link>
        <Button type="submit" loading={busy} className="flex-1 sm:flex-none">
          {busy ? 'Sending…' : 'Send application'}
          {!busy && <ArrowRight aria-hidden />}
        </Button>
      </div>
    </form>
  );
}

function CardTitle({ title, text }: { title: string; text: string }) {
  return (
    <div className="flex flex-col gap-1">
      <h2 className="text-h3">{title}</h2>
      <p className="text-body-s text-caption">{text}</p>
    </div>
  );
}
