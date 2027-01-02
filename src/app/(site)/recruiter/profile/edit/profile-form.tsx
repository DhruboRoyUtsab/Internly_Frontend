'use client';

import { useState, useTransition } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link as LinkIcon, Phone, User } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { FormAlert } from '@/components/auth/form-parts';
import { RecruiterPhoto } from '@/components/recruiter/recruiter-photo';
import { useSession } from '@/components/session-provider';
import { Button, buttonStyles } from '@/components/ui/button';
import { Card } from '@/components/ui/display';
import { Input, Textarea } from '@/components/ui/field';
import { FileInput } from '@/components/ui/file-input';
import { api } from '@/lib/api/client';
import { ApiError } from '@/lib/api/envelope';
import { applyServerError } from '@/lib/forms';
import { isUploaded } from '@/lib/recruiter/photo';
import type { RecruiterProfile } from '@/lib/recruiter/queries';
import {
  PHOTO_ACCEPT,
  PHOTO_RULES,
  photoSchema,
  recruiterSchema,
  type RecruiterInput,
  type RecruiterValues,
} from '@/lib/validation/recruiter';

export function RecruiterProfileForm({
  userId,
  fullName,
  profile,
}: {
  userId: string;
  fullName: string;
  profile: RecruiterProfile;
}) {
  const router = useRouter();
  const { refresh } = useSession();
  const path = `/recruiters/profile/${userId}` as const;
  const [isLeaving, startLeaving] = useTransition();
  const [removing, setRemoving] = useState(false);
  const [photo, setPhoto] = useState<File | null>(null);
  const [photoError, setPhotoError] = useState<string>();
  const form = useForm<RecruiterInput, unknown, RecruiterValues>({
    resolver: zodResolver(recruiterSchema),
    defaultValues: {
      fullname: fullName,
      phone: profile.phone ?? '',
      // An uploaded photo is not a link the recruiter can edit.
      ImageUrl: isUploaded(profile.ImageURL) ? '' : (profile.ImageURL ?? ''),
      bio: profile.bio ?? '',
    },
  });
  const { errors, isSubmitting, dirtyFields } = form.formState;
  const busy = isSubmitting || isLeaving;

  const choose = async (file: File | null) => {
    setPhotoError(undefined);
    setPhoto(null);
    if (!file) return;
    const checked = await photoSchema.safeParseAsync(file);
    if (checked.success) setPhoto(file);
    else setPhotoError(checked.error.issues[0].message);
  };

  const removePhoto = async () => {
    setRemoving(true);
    try {
      await api(`${path}/image`, { method: 'DELETE' });
      toast.success('Photo removed');
      form.resetField('ImageUrl', { defaultValue: '' });
      router.refresh();
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : 'The server cannot be reached.');
    } finally {
      setRemoving(false);
    }
  };

  const submit = form.handleSubmit(async ({ ImageUrl, ...values }) => {
    try {
      // The link is only sent when it was changed, or it would clear an uploaded photo.
      await api(path, {
        method: 'PATCH',
        body: dirtyFields.ImageUrl ? { ...values, ImageUrl } : values,
      });
    } catch (error) {
      applyServerError(form, error);
      return;
    }
    // The header shows the name. It is saved now, even if the photo below fails.
    await refresh().catch(() => undefined);
    if (photo) {
      const body = new FormData();
      body.append('image', photo);
      try {
        await api(`${path}/image`, { method: 'POST', body });
      } catch (error) {
        setPhotoError(
          `Your other changes are saved, but the photo was not. ${
            error instanceof ApiError ? error.message : 'Please try again.'
          }`,
        );
        return;
      }
    }
    toast.success('Profile saved');
    startLeaving(() => {
      router.push('/recruiter/profile');
      router.refresh();
    });
  });

  return (
    <form method="post" noValidate onSubmit={submit} className="flex flex-col gap-5">
      <Card className="flex flex-col gap-5">
        <div className="grid items-start gap-5 sm:grid-cols-2">
          <Input
            label="Full name"
            icon={User}
            autoComplete="name"
            readOnly={busy}
            error={errors.fullname?.message}
            {...form.register('fullname')}
          />
          <Input
            label="Phone"
            type="tel"
            icon={Phone}
            autoComplete="tel"
            readOnly={busy}
            error={errors.phone?.message}
            {...form.register('phone')}
          />
        </div>
        <div className="flex flex-wrap items-end gap-4">
          <RecruiterPhoto name={fullName} url={profile.ImageURL} size="l" />
          <div className="min-w-56 flex-1">
            <FileInput
              label="Upload a photo"
              accept={PHOTO_ACCEPT}
              rules={PHOTO_RULES}
              file={photo}
              onChange={choose}
              error={photoError}
              disabled={busy}
            />
          </div>
          {profile.ImageURL && (
            <Button variant="ghost" size="m" onClick={removePhoto} loading={removing}>
              Remove photo
            </Button>
          )}
        </div>
        <Input
          label="Or a photo link"
          icon={LinkIcon}
          inputMode="url"
          autoCapitalize="none"
          spellCheck={false}
          hint="Must start with https:// or http://"
          readOnly={busy}
          error={errors.ImageUrl?.message}
          {...form.register('ImageUrl')}
        />
        <Textarea
          label="Bio"
          hint="Up to 1,000 characters."
          rows={4}
          readOnly={busy}
          error={errors.bio?.message}
          {...form.register('bio')}
        />
      </Card>

      <FormAlert message={errors.root?.server?.message} />
      <div className="flex justify-end gap-3">
        <Link href="/recruiter/profile" className={buttonStyles({ variant: 'secondary' })}>
          Cancel
        </Link>
        <Button type="submit" loading={busy}>
          {busy ? 'Saving…' : 'Save changes'}
        </Button>
      </div>
    </form>
  );
}
