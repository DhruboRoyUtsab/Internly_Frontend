import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, Check, Search, User, X, type LucideIcon } from 'lucide-react';
import { PersonalPage } from '@/components/layout/personal-page';
import { DocumentRow } from '@/components/student/document-row';
import { buttonStyles } from '@/components/ui/button';
import { Alert, Badge, Card, IconTile } from '@/components/ui/display';
import { Timeline } from '@/components/ui/timeline';
import { requireRole } from '@/lib/auth/session';
import { getMyVerification } from '@/lib/student/queries';
import type { Verification } from '@/lib/student/types';
import { requestSteps, statusBadges } from '@/lib/student/verification';
import { DocumentForm } from './document-form';
import { verificationHeading } from './heading';

export const metadata: Metadata = { title: verificationHeading.title };

export default async function VerificationPage() {
  const user = await requireRole('STUDENT');
  const request = await getMyVerification();
  return (
    <PersonalPage {...verificationHeading} role={user.role}>
      {!request ? (
        <NotSubmitted />
      ) : request.status === 'APPROVED' ? (
        <Approved request={request} />
      ) : request.status === 'REJECTED' ? (
        <Rejected request={request} />
      ) : (
        <Pending request={request} />
      )}
    </PersonalPage>
  );
}

function NotSubmitted() {
  return (
    <>
      <Card className="flex flex-col gap-5">
        <div className="flex flex-col gap-1">
          <h2 className="text-h3">Submit your student document</h2>
          <p className="text-body-s text-caption">
            Upload your student ID card or enrolment letter. An admin will open it and check your
            details.
          </p>
        </div>
        <DocumentForm submitLabel="Submit for review" />
      </Card>
      <Card className="flex flex-col gap-5">
        <h2 className="text-h3">What makes a good document</h2>
        <ul className="flex flex-col gap-3 text-body-s text-ink-2">
          <Tip>Your name matches your Internly account</Tip>
          <Tip>University name and student ID are readable</Tip>
          <Tip>The card or letter is still valid</Tip>
          <Tip avoid>No cropped photos or screenshots of a portal</Tip>
        </ul>
      </Card>
    </>
  );
}

function Tip({ avoid = false, children }: { avoid?: boolean; children: string }) {
  const Icon = avoid ? X : Check;
  return (
    <li className="flex items-center gap-3">
      <Icon
        aria-hidden
        className={`size-[18px] shrink-0 ${avoid ? 'text-danger' : 'text-success'}`}
      />
      {children}
    </li>
  );
}

function Pending({ request }: { request: Verification }) {
  return (
    <>
      <Alert tone="warning" title="Your document is waiting for review">
        You can browse and save internships meanwhile. Applying opens after approval.
      </Alert>
      <Status request={request}>
        <DocumentRow request={request} />
      </Status>
      <Card className="flex flex-col gap-5">
        <h2 className="text-h3">While you wait</h2>
        <Suggestion
          icon={User}
          title="Finish your profile"
          text="Add skills, interests and a portfolio link."
          href="/student/profile/edit"
          action="Edit profile"
        />
        <hr className="border-line" />
        <Suggestion
          icon={Search}
          title="Save internships you like"
          text="Come back and apply once you are approved."
          href="/internships"
          action="Browse"
        />
      </Card>
    </>
  );
}

function Approved({ request }: { request: Verification }) {
  return (
    <>
      <Alert tone="success" title="You are a verified student">
        You can now apply to any open internship.
      </Alert>
      <Status request={request}>
        <DocumentRow request={request} />
        <Link href="/internships" className={buttonStyles({ className: 'self-start' })}>
          Find internships
          <ArrowRight aria-hidden />
        </Link>
      </Status>
    </>
  );
}

function Rejected({ request }: { request: Verification }) {
  return (
    <>
      <Alert tone="danger" title="Your document was not approved">
        <p className="wrap-break-word">
          {request.adminNote
            ? `Note from admin: ${request.adminNote}`
            : 'Send a clear, valid document that shows your name and university.'}
        </p>
      </Alert>
      <Status request={request} />
      <Card className="flex flex-col gap-5">
        <div className="flex flex-col gap-1">
          <h2 className="text-h3">Send a new document</h2>
          <p className="text-body-s text-caption">
            This replaces the old document and starts a new review.
          </p>
        </div>
        <DocumentForm submitLabel="Submit again" />
      </Card>
    </>
  );
}

function Status({ request, children }: { request: Verification; children?: React.ReactNode }) {
  const { tone, label } = statusBadges[request.status];
  return (
    <Card className="flex flex-col gap-5">
      <div className="flex items-center justify-between gap-4">
        <h2 className="text-h3">Request status</h2>
        <Badge tone={tone} dot>
          {label}
        </Badge>
      </div>
      <Timeline steps={requestSteps(request)} />
      {children}
    </Card>
  );
}

function Suggestion({
  icon,
  title,
  text,
  href,
  action,
}: {
  icon: LucideIcon;
  title: string;
  text: string;
  href: string;
  action: string;
}) {
  return (
    <div className="flex flex-wrap items-center gap-4 sm:flex-nowrap">
      <IconTile icon={icon} />
      <div className="min-w-24 flex-1 text-body-s">
        <h3 className="font-sans font-semibold">{title}</h3>
        <p className="text-caption">{text}</p>
      </div>
      <Link href={href} className={buttonStyles({ variant: 'secondary', size: 'm' })}>
        {action}
      </Link>
    </div>
  );
}
