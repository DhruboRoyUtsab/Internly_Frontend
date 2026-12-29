'use client';

import { useTransition } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { zodResolver } from '@hookform/resolvers/zod';
import { Calendar, GraduationCap, Landmark, Link as LinkIcon } from 'lucide-react';
import { Controller, useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { FormAlert } from '@/components/auth/form-parts';
import { Button, buttonStyles } from '@/components/ui/button';
import { Card } from '@/components/ui/display';
import { Input, Select } from '@/components/ui/field';
import { TagInput } from '@/components/ui/tag-input';
import { api } from '@/lib/api/client';
import { applyServerError } from '@/lib/forms';
import type { StudentProfile } from '@/lib/student/types';
import { splitTags } from '@/lib/tags';
import { profileSchema, type ProfileInput, type ProfileValues } from '@/lib/validation/profile';

const STUDY_YEARS = Array.from({ length: 10 }, (_, index) => index + 1);
const TAG_HINT = 'Up to 500 characters in total. Press Enter or type a comma to add one.';

export function ProfileForm({
  profile,
  thisYear,
}: {
  profile: StudentProfile | null;
  thisYear: number;
}) {
  const router = useRouter();
  const [isLeaving, startLeaving] = useTransition();
  const form = useForm<ProfileInput, unknown, ProfileValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      institution: profile?.institution ?? '',
      degreeProgram: profile?.degreeProgram ?? '',
      department: profile?.department ?? '',
      studyYear: String(profile?.studyYear ?? ''),
      graduationYear: String(profile?.graduationYear ?? ''),
      skills: splitTags(profile?.skills),
      interests: splitTags(profile?.interests),
      portfolioUrl: profile?.portfolioUrl ?? '',
    },
  });
  const { errors, isSubmitting } = form.formState;
  const busy = isSubmitting || isLeaving;

  const submit = form.handleSubmit(async (values) => {
    try {
      // Sign-up creates an empty profile. If an admin deleted it, make a new one.
      if (profile) await api(`/student-profile/${profile.id}`, { method: 'PATCH', body: values });
      else await api('/student-profile', { method: 'POST', body: values });
    } catch (error) {
      applyServerError(form, error);
      return;
    }
    toast.success('Profile saved');
    startLeaving(() => router.push('/student/profile'));
  });

  return (
    <form method="post" noValidate onSubmit={submit} className="flex flex-col gap-5">
      <Card className="flex flex-col gap-5">
        <h2 className="text-h3">Education</h2>
        <Input
          label="Institution"
          icon={Landmark}
          readOnly={busy}
          error={errors.institution?.message}
          {...form.register('institution')}
        />
        <div className="grid items-start gap-5 sm:grid-cols-2">
          <Input
            label="Degree program"
            icon={GraduationCap}
            readOnly={busy}
            error={errors.degreeProgram?.message}
            {...form.register('degreeProgram')}
          />
          <Input
            label="Department"
            readOnly={busy}
            error={errors.department?.message}
            {...form.register('department')}
          />
          <Select
            label="Study year"
            icon={Calendar}
            error={errors.studyYear?.message}
            {...form.register('studyYear')}
          >
            <option value="">Not set</option>
            {STUDY_YEARS.map((year) => (
              <option key={year} value={year}>
                Year {year}
              </option>
            ))}
          </Select>
          <Select
            label="Graduation year"
            icon={Calendar}
            error={errors.graduationYear?.message}
            {...form.register('graduationYear')}
          >
            <option value="">Not set</option>
            {graduationYears(thisYear, profile?.graduationYear).map((year) => (
              <option key={year} value={year}>
                {year}
              </option>
            ))}
          </Select>
        </div>
      </Card>

      <Card className="flex flex-col gap-5">
        <h2 className="text-h3">Skills and interests</h2>
        <Controller
          control={form.control}
          name="skills"
          render={({ field: { value, onChange, onBlur } }) => (
            <TagInput
              label="Skills"
              placeholder="Add a skill"
              hint={TAG_HINT}
              disabled={busy}
              error={errors.skills?.message}
              {...{ value, onChange, onBlur }}
            />
          )}
        />
        <Controller
          control={form.control}
          name="interests"
          render={({ field: { value, onChange, onBlur } }) => (
            <TagInput
              label="Interests"
              placeholder="Add an interest"
              hint={TAG_HINT}
              disabled={busy}
              error={errors.interests?.message}
              {...{ value, onChange, onBlur }}
            />
          )}
        />
      </Card>

      <Card className="flex flex-col gap-5">
        <h2 className="text-h3">Portfolio</h2>
        <Input
          label="Portfolio link"
          icon={LinkIcon}
          inputMode="url"
          autoComplete="url"
          autoCapitalize="none"
          spellCheck={false}
          placeholder="https://github.com/yourname"
          hint="GitHub, Behance or your own site."
          readOnly={busy}
          error={errors.portfolioUrl?.message}
          {...form.register('portfolioUrl')}
        />
      </Card>

      <FormAlert message={errors.root?.server?.message} />
      <div className="flex justify-end gap-3">
        <Link href="/student/profile" className={buttonStyles({ variant: 'secondary' })}>
          Cancel
        </Link>
        <Button type="submit" loading={busy}>
          {busy ? 'Saving…' : 'Save changes'}
        </Button>
      </div>
    </form>
  );
}

/** Ten years back to eight ahead, plus the saved year if it lies outside. */
function graduationYears(thisYear: number, saved?: number | null): number[] {
  const years = Array.from({ length: 19 }, (_, index) => thisYear + 8 - index);
  if (saved && !years.includes(saved)) years.push(saved);
  return years.sort((a, b) => b - a);
}
