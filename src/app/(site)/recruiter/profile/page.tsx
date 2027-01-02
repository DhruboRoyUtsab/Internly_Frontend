import type { Metadata } from 'next';
import Link from 'next/link';
import { Pencil } from 'lucide-react';
import { RecruiterPhoto } from '@/components/recruiter/recruiter-photo';
import { buttonStyles } from '@/components/ui/button';
import { Badge, Card, Detail, PageHeading } from '@/components/ui/display';
import { requireRole } from '@/lib/auth/session';
import { isUploaded } from '@/lib/recruiter/photo';
import { getRecruiterProfile } from '@/lib/recruiter/queries';

export const metadata: Metadata = { title: 'My profile' };

export default async function RecruiterProfilePage() {
  const user = await requireRole('RECRUITER');
  const profile = await getRecruiterProfile(user.id);

  return (
    <>
      <PageHeading
        title="My profile"
        description="Premium students see your name, photo and bio."
        action={
          <Link href="/recruiter/profile/edit" className={buttonStyles()}>
            Edit profile
            <Pencil aria-hidden />
          </Link>
        }
      />
      <Card className="flex flex-wrap items-center gap-5">
        <RecruiterPhoto name={user.fullName} url={profile.ImageURL} size="l" />
        <div className="flex min-w-0 flex-col gap-1">
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="text-h2 wrap-break-word">{user.fullName}</h2>
            <Badge tone="info">Recruiter</Badge>
          </div>
          <p className="text-body-s wrap-break-word text-ink-2">{user.email}</p>
          <p className="text-note text-caption">Recruiter ID {profile.recruiterId}</p>
        </div>
      </Card>
      <Card className="flex flex-col gap-5">
        <h2 className="text-h3">About</h2>
        <p className="text-body-s wrap-break-word whitespace-pre-line text-ink-2">
          {profile.bio || 'You have not written a bio yet.'}
        </p>
        <dl className="grid gap-5 border-t border-line pt-5 sm:grid-cols-2">
          <Detail label="Phone">{profile.phone}</Detail>
          <Detail label="Photo">
            {isUploaded(profile.ImageURL) ? 'Uploaded' : profile.ImageURL}
          </Detail>
        </dl>
      </Card>
    </>
  );
}
