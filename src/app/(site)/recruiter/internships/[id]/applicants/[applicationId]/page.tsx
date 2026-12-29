import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ExternalLink } from 'lucide-react';
import { LoadError } from '@/components/admin/load-error';
import { Columns } from '@/components/applications/columns';
import { ResumeRow } from '@/components/applications/resume-row';
import { StatusBadge } from '@/components/applications/status-badge';
import { Breadcrumb } from '@/components/ui/breadcrumb';
import { Card, Detail, PageHeading, chipStyles } from '@/components/ui/display';
import { Timeline } from '@/components/ui/timeline';
import { orUndefined } from '@/lib/admin/queries';
import { getApplication } from '@/lib/applications/queries';
import { applicantName, historySteps, nextStatuses } from '@/lib/applications/status';
import type { Applicant } from '@/lib/applications/types';
import { formatDate } from '@/lib/format';
import { webUrl } from '@/lib/student/profile';
import { splitTags } from '@/lib/tags';
import { StatusForm } from './status-form';

export const metadata: Metadata = { title: 'Review applicant' };

export default async function ReviewPage({
  params,
}: PageProps<'/recruiter/internships/[id]/applicants/[applicationId]'>) {
  const { id, applicationId } = await params;
  const listPath = `/recruiter/internships/${id}/applicants`;
  const above = [
    { label: 'My internships', href: '/recruiter/internships' },
    { label: 'Applicants', href: listPath },
  ];

  const result = await orUndefined(getApplication(applicationId));
  if (result === undefined) {
    return (
      <>
        <PageHeading
          title="Review applicant"
          description="Something went wrong."
          breadcrumb={<Breadcrumb links={above} current="Review applicant" />}
        />
        <LoadError what="this application" />
      </>
    );
  }
  if (!result || result.application.internshipId !== id) notFound();

  const { application, history } = result;
  const name = applicantName(application);
  const options = nextStatuses(application.status);
  return (
    <>
      <PageHeading
        title={name}
        description={`Applied on ${formatDate(application.appliedAt)}`}
        breadcrumb={<Breadcrumb links={above} current={name} />}
        action={<StatusBadge status={application.status} />}
      />
      <Columns
        wide
        side={
          options.length > 0 ? (
            // A new status brings new options, so the form starts again.
            <StatusForm
              key={application.status}
              applicationId={application.id}
              options={options}
              listPath={listPath}
            />
          ) : (
            <Card className="flex flex-col gap-1">
              <h2 className="text-h3">Decision made</h2>
              <p className="text-body-s text-caption">
                {application.status === 'OFFERED'
                  ? 'You offered this internship to the student.'
                  : 'You rejected this application.'}{' '}
                This is final and cannot be changed.
              </p>
            </Card>
          )
        }
      >
        <Card className="flex flex-col gap-5">
          <h2 className="text-h3">Cover letter</h2>
          <p className="wrap-break-word whitespace-pre-wrap text-ink-2">
            {application.coverLetterText}
          </p>
        </Card>
        <Card className="flex flex-col gap-5">
          <h2 className="text-h3">Resume</h2>
          <ResumeRow application={application} />
        </Card>
        <Profile profile={application.studentProfile} />
        <Card className="flex flex-col gap-5">
          <h2 className="text-h3">Status history</h2>
          <Timeline steps={historySteps(application, history, 'recruiter')} />
        </Card>
      </Columns>
    </>
  );
}

function Profile({ profile }: { profile: Applicant | null }) {
  if (!profile) {
    return (
      <Card className="flex flex-col gap-1">
        <h2 className="text-h3">Profile</h2>
        <p className="text-body-s text-caption">This student’s profile was deleted.</p>
      </Card>
    );
  }
  const skills = splitTags(profile.skills);
  const portfolio = webUrl(profile.portfolioUrl);
  const email = profile.user?.email;
  return (
    <Card className="flex flex-col gap-5">
      <h2 className="text-h3">Profile</h2>
      <dl className="grid gap-5 sm:grid-cols-2">
        <Detail label="Institution">{profile.institution}</Detail>
        <Detail label="Degree program">{profile.degreeProgram}</Detail>
        <Detail label="Department">{profile.department}</Detail>
        <Detail label="Study year">{profile.studyYear && `Year ${profile.studyYear}`}</Detail>
        <Detail label="Graduation year">{profile.graduationYear}</Detail>
        <Detail label="Email">
          {email && (
            <a href={`mailto:${email}`} className="text-primary hover:underline">
              {email}
            </a>
          )}
        </Detail>
        {portfolio && (
          <Detail label="Portfolio" className="sm:col-span-2">
            <a
              href={portfolio}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex max-w-full items-center gap-2 text-primary hover:underline"
            >
              <span className="min-w-0 wrap-anywhere">{portfolio}</span>
              <ExternalLink aria-hidden className="size-4 shrink-0" />
              <span className="sr-only">in a new tab</span>
            </a>
          </Detail>
        )}
      </dl>
      <div className="flex flex-col gap-3">
        <h3 className="font-sans text-body-s font-semibold">Skills</h3>
        {skills.length > 0 ? (
          <ul className="flex flex-wrap gap-2">
            {skills.map((skill) => (
              <li key={skill} className={chipStyles}>
                <span className="truncate">{skill}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-body-s text-caption">Not added</p>
        )}
      </div>
    </Card>
  );
}
