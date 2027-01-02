'use client';

import { useTransition } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { zodResolver } from '@hookform/resolvers/zod';
import { Banknote, Briefcase, Calendar, Clock, Landmark, MapPin, Users } from 'lucide-react';
import { Controller, useForm } from 'react-hook-form';
import { FormAlert } from '@/components/auth/form-parts';
import { Button, buttonStyles } from '@/components/ui/button';
import { Alert, Card } from '@/components/ui/display';
import { Input, Select, Textarea } from '@/components/ui/field';
import { RadioCards } from '@/components/ui/radio-cards';
import { TagInput } from '@/components/ui/tag-input';
import { api } from '@/lib/api/client';
import { applyServerError } from '@/lib/forms';
import { toDateField, toDeadline } from '@/lib/internships/dates';
import type { OwnInternship } from '@/lib/internships/manage';
import { splitTags } from '@/lib/tags';
import {
  internshipSchema,
  type InternshipInput,
  type InternshipValues,
} from '@/lib/validation/internship';

/** Posts a new internship, or edits the one passed in. */
export function InternshipForm({
  internship,
  today,
}: {
  internship?: OwnInternship;
  /** "2026-12-30", from the server so it does not depend on the browser's clock. */
  today: string;
}) {
  const router = useRouter();
  const [isLeaving, startLeaving] = useTransition();
  const savedDeadline = internship ? toDateField(internship.deadline) : '';
  const form = useForm<InternshipInput, unknown, InternshipValues>({
    resolver: zodResolver(internshipSchema),
    defaultValues: {
      title: internship?.title ?? '',
      companyName: internship?.companyName ?? '',
      description: internship?.description ?? '',
      workMode: internship?.workMode ?? 'ONSITE',
      location: internship?.location ?? '',
      duration: internship?.duration ?? '',
      stipend: internship?.stipend == null ? '' : String(Number(internship.stipend)),
      openings: String(internship?.openings ?? 1),
      skills: splitTags(internship?.skills),
      visibility: internship?.visibility ?? 'STANDARD',
      deadline: savedDeadline,
      status: internship?.status ?? 'ACTIVE',
    },
  });
  const { errors, isSubmitting } = form.formState;
  const busy = isSubmitting || isLeaving;
  const broken = Object.keys(errors).filter((name) => name !== 'root').length;

  const submit = form.handleSubmit(async ({ status, deadline, ...values }) => {
    // An old posting keeps its past date; a new date has to be still to come.
    if (deadline < today && deadline !== savedDeadline) {
      form.setError('deadline', { message: 'Choose today or a later date.' });
      return;
    }
    const body = { ...values, deadline: toDeadline(deadline) };
    try {
      if (internship) {
        await api(`/internships/${internship.id}`, {
          method: 'PATCH',
          body: { ...body, status },
        });
      } else {
        await api('/internships', { method: 'POST', body });
      }
    } catch (error) {
      applyServerError(form, error);
      return;
    }
    startLeaving(() => {
      router.push(`/recruiter/internships?done=${internship ? 'saved' : 'posted'}`);
      router.refresh();
    });
  });

  return (
    <form method="post" noValidate onSubmit={submit} className="flex flex-col gap-5">
      {broken > 0 && (
        <Alert
          tone="danger"
          title={broken === 1 ? 'One field needs fixing' : `${broken} fields need fixing`}
        >
          Correct the marked fields, then {internship ? 'save' : 'publish'} again.
        </Alert>
      )}

      <Card className="flex flex-col gap-5">
        <h2 className="text-h3">Basics</h2>
        <Input
          label="Title"
          icon={Briefcase}
          readOnly={busy}
          error={errors.title?.message}
          {...form.register('title')}
        />
        <Input
          label="Company name"
          icon={Landmark}
          autoComplete="organization"
          readOnly={busy}
          error={errors.companyName?.message}
          {...form.register('companyName')}
        />
        <Textarea
          label="Description"
          hint="20 to 5,000 characters."
          rows={5}
          readOnly={busy}
          error={errors.description?.message}
          {...form.register('description')}
        />
      </Card>

      <Card className="flex flex-col gap-5">
        <h2 className="text-h3">Work details</h2>
        <div className="grid items-start gap-5 sm:grid-cols-2">
          <Select
            label="Work mode"
            icon={Briefcase}
            error={errors.workMode?.message}
            {...form.register('workMode')}
          >
            <option value="ONSITE">On-site</option>
            <option value="HYBRID">Hybrid</option>
            <option value="REMOTE">Remote</option>
          </Select>
          <Input
            label="Location"
            icon={MapPin}
            readOnly={busy}
            error={errors.location?.message}
            {...form.register('location')}
          />
          <Input
            label="Duration"
            icon={Clock}
            placeholder="3 months"
            readOnly={busy}
            error={errors.duration?.message}
            {...form.register('duration')}
          />
          <Input
            label="Stipend per month"
            icon={Banknote}
            inputMode="decimal"
            placeholder="In BDT; leave empty if unpaid"
            readOnly={busy}
            error={errors.stipend?.message}
            {...form.register('stipend')}
          />
          <Input
            label="Openings"
            icon={Users}
            inputMode="numeric"
            readOnly={busy}
            error={errors.openings?.message}
            {...form.register('openings')}
          />
          <Input
            label="Deadline"
            type="date"
            icon={Calendar}
            min={savedDeadline && savedDeadline < today ? savedDeadline : today}
            readOnly={busy}
            error={errors.deadline?.message}
            {...form.register('deadline')}
          />
        </div>
        <Controller
          control={form.control}
          name="skills"
          render={({ field: { value, onChange, onBlur } }) => (
            <TagInput
              label="Skills"
              placeholder="Add a skill"
              disabled={busy}
              error={errors.skills?.message}
              {...{ value, onChange, onBlur }}
            />
          )}
        />
      </Card>

      <Card>
        <Controller
          control={form.control}
          name="visibility"
          render={({ field: { value, onChange } }) => (
            <RadioCards
              legend="Who can apply?"
              disabled={busy}
              {...{ value, onChange }}
              options={[
                { value: 'STANDARD', title: 'Everyone', text: 'Any verified student can apply.' },
                {
                  value: 'PREMIUM_EXCLUSIVE',
                  title: 'Premium only',
                  text: 'Only students with an active Premium plan can apply.',
                },
              ]}
            />
          )}
        />
      </Card>

      {internship && (
        <Card>
          <Controller
            control={form.control}
            name="status"
            render={({ field: { value, onChange } }) => (
              <label className="flex cursor-pointer items-center justify-between gap-4">
                <span className="flex flex-col gap-1">
                  <span className="text-h3">Accepting applications</span>
                  <span className="text-note text-caption">
                    Turn off to close this internship and hide it from students.
                  </span>
                </span>
                <input
                  type="checkbox"
                  role="switch"
                  disabled={busy}
                  checked={value === 'ACTIVE'}
                  onChange={(event) => onChange(event.target.checked ? 'ACTIVE' : 'INACTIVE')}
                  className="relative h-6 w-11 shrink-0 cursor-pointer appearance-none rounded-full bg-line-strong transition-colors before:absolute before:top-0.5 before:left-0.5 before:size-5 before:rounded-full before:bg-surface before:transition-transform checked:bg-primary checked:before:translate-x-5"
                />
              </label>
            )}
          />
        </Card>
      )}

      <FormAlert message={errors.root?.server?.message} />
      <div className="flex justify-end gap-3">
        <Link href="/recruiter/internships" className={buttonStyles({ variant: 'secondary' })}>
          Cancel
        </Link>
        <Button type="submit" loading={busy}>
          {internship
            ? busy
              ? 'Saving…'
              : 'Save changes'
            : busy
              ? 'Publishing…'
              : 'Publish internship'}
        </Button>
      </div>
    </form>
  );
}
