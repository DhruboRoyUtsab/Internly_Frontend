import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowRight, Lock, Sparkles } from 'lucide-react';
import { CompanyTile } from '@/components/internships/internship-card';
import { RecruiterPhoto } from '@/components/recruiter/recruiter-photo';
import { SaveButton } from '@/components/student/save-button';
import { Breadcrumb } from '@/components/ui/breadcrumb';
import { buttonStyles } from '@/components/ui/button';
import { Alert, Badge, Card, chipStyles, Detail } from '@/components/ui/display';
import { savedIdsFor } from '@/lib/applications/queries';
import { cn } from '@/lib/cn';
import { formatDate } from '@/lib/format';
import { isClosed, workModeNames } from '@/lib/internships/format';
import { getInternship } from '@/lib/internships/queries';
import type { AccessTier, InternshipFull, PublicInternship } from '@/lib/internships/types';
import { splitTags } from '@/lib/tags';

export async function generateMetadata({
  params,
}: PageProps<'/internships/[id]'>): Promise<Metadata> {
  const result = await getInternship((await params).id).catch(() => null);
  if (!result) return { title: 'Internship' };
  const { title, companyName } = result.internship;
  return { title: `${title} at ${companyName}` };
}

// Rendered on each request (SSR): a Premium student sees more than anyone else, and that
// must never be cached and served to another visitor.
export default async function InternshipPage({ params }: PageProps<'/internships/[id]'>) {
  const result = await getInternship((await params).id);
  if (!result) notFound();

  const { internship, access } = result;
  const { title, companyName, workMode, duration, deadline } = internship;
  const closed = isClosed(deadline);
  const saved = closed ? null : await savedIdsFor(access.tier);
  const needsPremium = internship.isPremiumExclusive && access.tier === 'FREE';

  return (
    <>
      <Breadcrumb links={[{ label: 'Internships', href: '/internships' }]} current={title} />

      <Card className="flex flex-col gap-5 md:flex-row md:items-center">
        <div className="flex min-w-0 flex-1 flex-col gap-4 sm:flex-row sm:items-center sm:gap-5">
          <CompanyTile name={companyName} large />
          <div className="flex min-w-0 flex-col gap-2">
            <h1 className="text-h1 wrap-break-word">{title}</h1>
            <div className="flex flex-wrap items-center gap-3">
              <p className="font-medium text-ink-2">{companyName}</p>
              <Badge>{workModeNames[workMode]}</Badge>
              {duration && <Badge>{duration}</Badge>}
              {internship.isPremiumExclusive && <Badge tone="warning">Premium only</Badge>}
            </div>
          </div>
        </div>
        {/* Recruiters and admins cannot apply. */}
        {!closed && access.tier !== 'STAFF' && (
          <div className="flex flex-col gap-3">
            <ApplyLink tier={access.tier} id={internship.id} needsPremium={needsPremium} />
            {saved && (
              <SaveButton internshipId={internship.id} initialSaved={saved.has(internship.id)} />
            )}
          </div>
        )}
      </Card>

      {closed ? (
        <Alert tone="warning" title="The deadline has passed">
          Applications closed on {formatDate(deadline)}.{' '}
          <Link href="/internships" className="font-medium underline">
            Browse other open internships
          </Link>
          .
        </Alert>
      ) : (
        needsPremium && (
          <Alert tone="warning" title="Only Premium students can apply">
            Upgrade your plan to apply for this internship.
          </Alert>
        )
      )}

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="flex min-w-0 flex-col gap-5">
          {internship.isLocked ? (
            <Preview id={internship.id} text={internship.descriptionPreview} tier={access.tier} />
          ) : (
            <Full internship={internship} />
          )}
        </div>
        <AtAGlance internship={internship} />
      </div>
    </>
  );
}

/** Brings the visitor back to this internship after signing in. */
const signInHref = (id: string) => `/login?next=/internships/${id}`;

function ApplyLink({
  tier,
  id,
  needsPremium,
}: {
  tier: AccessTier;
  id: string;
  needsPremium: boolean;
}) {
  const [href, label] =
    tier === 'GUEST'
      ? [signInHref(id), 'Sign in to apply']
      : needsPremium
        ? ['/pricing', 'Get Premium to apply']
        : [`/internships/${id}/apply`, 'Apply now'];
  return (
    <Link href={href} className={buttonStyles()}>
      {label}
      <ArrowRight aria-hidden />
    </Link>
  );
}

const locked = [
  'Full description',
  'Stipend and number of openings',
  'Required skills',
  'Recruiter name and bio',
];

function Preview({ id, text, tier }: { id: string; text: string; tier: AccessTier }) {
  const guest = tier === 'GUEST';
  return (
    <>
      <Card className="flex flex-col gap-5">
        <h2 className="text-h3">About this internship</h2>
        <p className="wrap-break-word text-ink-2">{text}</p>
      </Card>
      <Card className="flex flex-col items-start gap-4">
        <div className="flex items-center gap-4">
          <span className="grid size-11 shrink-0 place-items-center rounded-sm bg-accent-tint text-accent-ink">
            <Lock aria-hidden className="size-5" />
          </span>
          <div className="flex flex-col gap-1">
            <h2 className="text-h3">See the full details with Premium</h2>
            <p className="text-body-s text-caption">
              {guest
                ? 'Sign in as a student with an active Premium plan.'
                : 'Your free plan shows a short preview.'}
            </p>
          </div>
        </div>
        <ul className="flex flex-col gap-2 text-body-s text-ink-2">
          {locked.map((item) => (
            <li key={item} className="flex items-center gap-2">
              <Lock aria-hidden className="size-4 shrink-0" />
              {item}
            </li>
          ))}
        </ul>
        {guest ? (
          <Link href={signInHref(id)} className={buttonStyles()}>
            Sign in
          </Link>
        ) : (
          <Link href="/pricing" className={buttonStyles()}>
            See Premium
            <Sparkles aria-hidden />
          </Link>
        )}
      </Card>
    </>
  );
}

function Full({ internship: { description, skills, recruiter } }: { internship: InternshipFull }) {
  const tags = splitTags(skills);
  return (
    <>
      <Card className="flex flex-col gap-5">
        <h2 className="text-h3">About this internship</h2>
        <p className="wrap-break-word whitespace-pre-line text-ink-2">{description}</p>
        {tags.length > 0 && (
          <>
            <hr className="border-line" />
            <h3 className="font-sans text-body-s font-semibold">Skills you need</h3>
            <ul className="flex flex-wrap gap-2">
              {tags.map((tag) => (
                <li key={tag} className={cn(chipStyles, 'rounded-sm font-medium')}>
                  {tag}
                </li>
              ))}
            </ul>
          </>
        )}
      </Card>
      {recruiter?.fullName && (
        <Card className="flex flex-col gap-5">
          <h2 className="text-h3">Recruiter</h2>
          <div className="flex items-center gap-4">
            <RecruiterPhoto name={recruiter.fullName} url={recruiter.imageUrl} />
            <div className="flex min-w-0 flex-col gap-1">
              <p className="font-semibold">{recruiter.fullName}</p>
              {recruiter.bio && (
                <p className="text-body-s wrap-break-word text-ink-2">{recruiter.bio}</p>
              )}
            </div>
          </div>
        </Card>
      )}
    </>
  );
}

function AtAGlance({ internship }: { internship: PublicInternship }) {
  const { workMode, location, duration, deadline, createdAt } = internship;
  return (
    <Card className="flex flex-col gap-4">
      <h2 className="text-h3">At a glance</h2>
      <dl className="flex flex-col gap-4">
        <Detail label="Work mode">{workModeNames[workMode]}</Detail>
        <Detail label="Location">
          {location || (workMode === 'REMOTE' ? 'Anywhere in Bangladesh' : null)}
        </Detail>
        <Detail label="Duration">{duration}</Detail>
        <Detail label="Apply by">{formatDate(deadline)}</Detail>
        <Detail label="Posted">{formatDate(createdAt)}</Detail>
        {!internship.isLocked && (
          <>
            <Detail label="Stipend">
              {internship.stipend === null
                ? null
                : `BDT ${internship.stipend.toLocaleString('en-US')} per month`}
            </Detail>
            <Detail label="Openings">{internship.openings}</Detail>
          </>
        )}
      </dl>
    </Card>
  );
}
