import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, ExternalLink, Pencil } from 'lucide-react';
import { PersonalPage } from '@/components/layout/personal-page';
import { buttonStyles } from '@/components/ui/button';
import { Avatar, Badge, Card, Detail, chipStyles } from '@/components/ui/display';
import { Timeline } from '@/components/ui/timeline';
import { requireRole } from '@/lib/auth/session';
import type { User } from '@/lib/auth/types';
import {
  applySteps,
  hasDetails,
  studySummary,
  verificationBadges,
  webUrl,
} from '@/lib/student/profile';
import { getMyProfile, getMyVerification } from '@/lib/student/queries';
import type { StudentProfile, Verification } from '@/lib/student/types';
import { splitTags } from '@/lib/tags';
import { profileHeading } from './heading';

export const metadata: Metadata = { title: 'My profile' };

export default async function ProfilePage() {
  const user = await requireRole('STUDENT');
  const [profile, verification] = await Promise.all([getMyProfile(), getMyVerification()]);
  const filled = hasDetails(profile);

  return (
    <PersonalPage
      {...profileHeading}
      role={user.role}
      action={
        filled && (
          <Link
            href="/student/profile/edit"
            className={buttonStyles({ className: 'w-full sm:w-auto' })}
          >
            Edit profile
            <Pencil aria-hidden />
          </Link>
        )
      }
    >
      <Identity user={user} profile={profile} verification={verification} />
      {filled ? (
        <Details profile={profile} />
      ) : (
        <ApplyChecklist user={user} profile={profile} verification={verification} />
      )}
    </PersonalPage>
  );
}

interface Props {
  user: User;
  profile: StudentProfile | null;
  verification: Verification | null;
}

function Identity({ user, profile, verification }: Props) {
  const badge = verificationBadges[verification?.status ?? 'NONE'];
  return (
    <Card className="relative overflow-hidden pt-12 sm:pt-12">
      <div aria-hidden className="absolute inset-x-0 top-0 h-24 overflow-hidden bg-primary-dark">
        <span className="absolute -top-[120px] right-5 size-60 rounded-full bg-primary opacity-70 blur-[40px]" />
        <span className="absolute top-5 -left-[60px] size-60 rounded-full bg-accent opacity-25 blur-[40px]" />
      </div>
      <div className="relative flex flex-col gap-3">
        <span className="w-fit rounded-full ring-4 ring-surface">
          <Avatar name={user.fullName} size="l" />
        </span>
        <div className="flex flex-col gap-2">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <h2 className="min-w-0 text-h2 wrap-break-word">{user.fullName}</h2>
            <Badge tone={badge.tone} dot>
              {badge.label}
            </Badge>
          </div>
          <p className="wrap-break-word text-ink-2">{studySummary(profile)}</p>
          <p className="text-body-s wrap-break-word text-caption">{user.email}</p>
        </div>
      </div>
    </Card>
  );
}

function ApplyChecklist({ user, profile, verification }: Props) {
  const steps = applySteps(user, profile, verification);
  const done = steps.filter((step) => step.state === 'done').length;
  const left = steps.length - done;
  const percent = Math.round((done / steps.length) * 100);
  return (
    <Card className="flex flex-col gap-5">
      <div className="flex flex-col gap-1">
        <h2 className="text-h3">Before you can apply</h2>
        <p className="text-body-s text-caption">
          {left === 1 ? 'One step left.' : left === 2 ? 'Two steps left.' : 'Three steps left.'}
        </p>
      </div>
      <div className="flex flex-col gap-2 text-body-s">
        <div className="flex justify-between">
          <p id="apply-progress" className="font-semibold">
            {done} of {steps.length} steps done
          </p>
          <p className="text-caption">{percent}%</p>
        </div>
        <div
          role="progressbar"
          aria-labelledby="apply-progress"
          aria-valuenow={percent}
          className="h-2 overflow-hidden rounded-full bg-line"
        >
          <div className="h-full rounded-full bg-primary" style={{ width: `${percent}%` }} />
        </div>
      </div>
      <Timeline steps={steps} />
      <Link href="/student/profile/edit" className={buttonStyles({ className: 'self-start' })}>
        Add my details
        <ArrowRight aria-hidden />
      </Link>
    </Card>
  );
}

function Details({ profile }: { profile: StudentProfile }) {
  const portfolio = webUrl(profile.portfolioUrl);
  return (
    <>
      <Card className="flex flex-col gap-5">
        <h2 className="text-h3">Education</h2>
        <dl className="grid gap-5 sm:grid-cols-6">
          <Detail label="Institution" className="sm:col-span-3">
            {profile.institution}
          </Detail>
          <Detail label="Degree program" className="sm:col-span-3">
            {profile.degreeProgram}
          </Detail>
          <Detail label="Department" className="sm:col-span-2">
            {profile.department}
          </Detail>
          <Detail label="Study year" className="sm:col-span-2">
            {profile.studyYear && `Year ${profile.studyYear}`}
          </Detail>
          <Detail label="Graduation year" className="sm:col-span-2">
            {profile.graduationYear}
          </Detail>
        </dl>
      </Card>

      <Card className="flex flex-col gap-5">
        <Tags title="Skills" text={profile.skills} />
        <hr className="border-line" />
        <Tags title="Interests" text={profile.interests} />
      </Card>

      <Card className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex min-w-0 flex-col gap-1">
          <h2 className="text-h3">Portfolio</h2>
          {profile.portfolioUrl ? (
            <p className="font-medium wrap-break-word text-primary">
              {profile.portfolioUrl.replace(/^https?:\/\//i, '').replace(/\/$/, '')}
            </p>
          ) : (
            <p className="text-caption">Not added</p>
          )}
        </div>
        {portfolio && (
          <a
            href={portfolio}
            target="_blank"
            rel="noopener noreferrer"
            className={buttonStyles({ variant: 'secondary', size: 'm' })}
          >
            Open link
            <ExternalLink aria-hidden />
            <span className="sr-only">(opens in a new tab)</span>
          </a>
        )}
      </Card>
    </>
  );
}

function Tags({ title, text }: { title: string; text: string | null }) {
  const tags = splitTags(text);
  return (
    <div className="flex flex-col gap-5">
      <h2 className="text-h3">{title}</h2>
      {tags.length > 0 ? (
        <ul className="flex flex-wrap gap-2">
          {tags.map((tag) => (
            <li key={tag} className={chipStyles}>
              <span className="min-w-0 wrap-break-word">{tag}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-caption">Not added</p>
      )}
    </div>
  );
}
