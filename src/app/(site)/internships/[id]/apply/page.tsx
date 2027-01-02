import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { ArrowRight } from 'lucide-react';
import { Columns } from '@/components/applications/columns';
import { InternshipCard } from '@/components/applications/internship-card';
import { SaveButton } from '@/components/student/save-button';
import { Breadcrumb } from '@/components/ui/breadcrumb';
import { buttonStyles } from '@/components/ui/button';
import { Alert, Card, PageHeading } from '@/components/ui/display';
import { Timeline } from '@/components/ui/timeline';
import { applyBlock, verifySteps } from '@/lib/applications/apply';
import { findMyApplication, getInternship, isSaved } from '@/lib/applications/queries';
import { requireRole } from '@/lib/auth/session';
import { studySummary } from '@/lib/student/profile';
import { getMyProfile, getMyVerification } from '@/lib/student/queries';
import type { Verification } from '@/lib/student/types';
import { ApplyForm } from './apply-form';
import { applyHeading } from './heading';

export const metadata: Metadata = { title: applyHeading.title };

export default async function ApplyPage({ params }: PageProps<'/internships/[id]/apply'>) {
  const { id } = await params;
  const user = await requireRole('STUDENT');
  const [internship, application, verification, profile] = await Promise.all([
    getInternship(id),
    findMyApplication(id),
    getMyVerification(),
    getMyProfile(),
  ]);
  if (application) redirect(`/student/applications/${application.id}`);
  if (!internship) notFound();

  const block = applyBlock(internship, verification);
  const descriptions = {
    closed: 'This internship is closed.',
    unverified: 'Verify your student account first.',
    premium: 'This internship is for Premium students.',
  };

  return (
    <>
      <PageHeading
        title={applyHeading.title}
        description={block ? descriptions[block] : applyHeading.description}
        breadcrumb={
          <Breadcrumb
            links={[
              { label: 'Internships', href: '/internships' },
              { label: internship.title, href: `/internships/${id}` },
            ]}
            current="Apply"
          />
        }
      />
      <Columns side={<InternshipCard title="Applying to" internship={internship} />}>
        {block === 'closed' && <Closed />}
        {block === 'premium' && <PremiumOnly id={id} />}
        {block === 'unverified' && <Unverified id={id} status={verification?.status} />}
        {!block && (
          <ApplyForm internshipId={id} name={user.fullName} studies={studySummary(profile)} />
        )}
      </Columns>
    </>
  );
}

function Closed() {
  return (
    <>
      <Alert tone="danger" title="The application deadline has passed">
        You can still browse other internships.
      </Alert>
      <Link href="/internships" className={buttonStyles({ className: 'self-start' })}>
        Browse internships
        <ArrowRight aria-hidden />
      </Link>
    </>
  );
}

async function PremiumOnly({ id }: { id: string }) {
  return (
    <>
      <Alert tone="warning" title="Only Premium students can apply">
        You can apply as soon as your Premium plan is active.
      </Alert>
      <div className="flex flex-wrap gap-3">
        <Link href="/pricing" className={buttonStyles()}>
          See Premium
          <ArrowRight aria-hidden />
        </Link>
        <SaveButton internshipId={id} initialSaved={await isSaved(id)} />
      </div>
    </>
  );
}

const unverifiedAlerts = {
  NONE: { tone: 'warning', title: 'Your student account is not verified yet' },
  PENDING: { tone: 'warning', title: 'Your student document is waiting for review' },
  REJECTED: { tone: 'danger', title: 'Your student document was not approved' },
} as const;

async function Unverified({ id, status }: { id: string; status?: Verification['status'] }) {
  const alert = unverifiedAlerts[status === 'PENDING' || status === 'REJECTED' ? status : 'NONE'];
  return (
    <>
      <Alert {...alert}>Recruiters only receive applications from verified students.</Alert>
      <Card className="flex flex-col gap-5">
        <h2 className="text-h3">What to do next</h2>
        <Timeline steps={verifySteps(status)} />
        <div className="flex flex-wrap gap-3">
          <Link href="/student/verification" className={buttonStyles()}>
            Go to verification
            <ArrowRight aria-hidden />
          </Link>
          <SaveButton internshipId={id} initialSaved={await isSaved(id)} />
        </div>
      </Card>
    </>
  );
}
