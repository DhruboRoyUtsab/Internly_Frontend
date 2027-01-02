import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowRight } from 'lucide-react';
import { LoadError } from '@/components/admin/load-error';
import { Columns } from '@/components/applications/columns';
import { InternshipCard } from '@/components/applications/internship-card';
import { ResumeRow } from '@/components/applications/resume-row';
import { StatusBadge } from '@/components/applications/status-badge';
import { Breadcrumb } from '@/components/ui/breadcrumb';
import { buttonStyles } from '@/components/ui/button';
import { Alert, Card, PageHeading } from '@/components/ui/display';
import { Timeline } from '@/components/ui/timeline';
import { countOpenInternships, orUndefined } from '@/lib/admin/queries';
import { getApplication } from '@/lib/applications/queries';
import { historySteps } from '@/lib/applications/status';

export const metadata: Metadata = { title: 'Application details' };

const above = [{ label: 'Applications', href: '/student/applications' }];

export default async function ApplicationPage({ params }: PageProps<'/student/applications/[id]'>) {
  const result = await orUndefined(getApplication((await params).id));
  if (result === undefined) {
    return (
      <>
        <PageHeading
          title="Application details"
          description="Something went wrong."
          breadcrumb={<Breadcrumb links={above} current="Application details" />}
        />
        <LoadError what="this application" />
      </>
    );
  }
  if (!result) notFound();

  const { application, history } = result;
  const { internship, status, coverLetterText } = application;
  const title = internship?.title ?? 'Removed internship';
  return (
    <>
      <PageHeading
        title={title}
        description={internship?.companyName}
        breadcrumb={<Breadcrumb links={above} current={title} />}
        action={<StatusBadge status={status} />}
      />
      {status === 'OFFERED' && (
        <Alert tone="success" title="You have an offer">
          {history.at(-1)?.note && 'Read the recruiter note in the status history below.'}
        </Alert>
      )}
      {!internship && (
        <Alert tone="warning" title="This internship was removed">
          Your application stays here for you to read, but its status will not change any more.
        </Alert>
      )}
      <Columns side={<InternshipCard title="Internship" internship={internship} />}>
        <Card className="flex flex-col gap-5">
          <h2 className="text-h3">Status history</h2>
          <Timeline steps={historySteps(application, history)} />
        </Card>
        <Card className="flex flex-col gap-5">
          <h2 className="text-h3">Your cover letter</h2>
          <p className="wrap-break-word whitespace-pre-wrap text-ink-2">{coverLetterText}</p>
        </Card>
        <Card className="flex flex-col gap-5">
          <h2 className="text-h3">Your resume</h2>
          <ResumeRow application={application} />
        </Card>
        {status === 'REJECTED' && <KeepGoing />}
      </Columns>
    </>
  );
}

async function KeepGoing() {
  const open = await orUndefined(countOpenInternships());
  return (
    <Card className="flex flex-wrap items-center justify-between gap-4">
      <div className="flex flex-col gap-1">
        <h2 className="text-h3">Keep going</h2>
        <p className="text-body-s text-caption">
          {open
            ? `${open} ${open === 1 ? 'internship is' : 'internships are'} open right now.`
            : 'See which internships are open.'}
        </p>
      </div>
      <Link href="/internships" className={buttonStyles()}>
        Browse internships
        <ArrowRight aria-hidden />
      </Link>
    </Card>
  );
}
