import Link from 'next/link';
import { ArrowRight, Calendar } from 'lucide-react';
import { SaveButton } from '@/components/student/save-button';
import { Badge, Card } from '@/components/ui/display';
import { workModes } from '@/lib/applications/status';
import { formatShortDate } from '@/lib/format';
import { isClosed } from '@/lib/saved/saved';
import type { SavedInternship } from '@/lib/saved/types';

export function SavedInternshipCard({
  saved: { internshipId, internship },
}: {
  saved: SavedInternship;
}) {
  if (!internship) {
    return (
      <Card className="flex h-full items-start justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h2 className="font-sans text-body font-semibold">Internship removed</h2>
          <p className="text-body-s text-caption">The recruiter deleted this internship.</p>
        </div>
        <SaveButton internshipId={internshipId} initialSaved icon refresh={false} />
      </Card>
    );
  }

  const { title, companyName, location, workMode, duration, deadline, visibility } = internship;
  const closed = isClosed(internship);
  return (
    <Card className="flex h-full flex-col gap-4">
      <div className="flex items-start gap-4">
        <span
          aria-hidden
          className="grid size-12 shrink-0 place-items-center rounded-md border border-line bg-page font-heading text-h3"
        >
          {companyName.trim().charAt(0).toUpperCase()}
        </span>
        <div className="flex min-w-0 flex-1 flex-col gap-1 wrap-break-word">
          <h2 className="font-sans text-body font-semibold">{title}</h2>
          <p className="text-body-s text-caption">
            {[companyName, location].filter(Boolean).join(' · ')}
          </p>
        </div>
        <SaveButton internshipId={internshipId} name={title} initialSaved icon refresh={false} />
      </div>
      <div className="flex flex-wrap gap-2">
        <Badge>{workModes[workMode]}</Badge>
        {duration && <Badge>{duration}</Badge>}
        {visibility === 'PREMIUM_EXCLUSIVE' && <Badge tone="warning">Premium only</Badge>}
        {closed && <Badge tone="danger">Closed</Badge>}
      </div>
      <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-line pt-4 text-body-s">
        <p className="flex items-center gap-2 text-ink-2">
          <Calendar aria-hidden className="size-4 text-caption" />
          {closed ? 'No longer accepting applications' : `Apply by ${formatShortDate(deadline)}`}
        </p>
        {/* The public page of a closed internship does not exist. */}
        {!closed && (
          <Link
            href={`/internships/${internshipId}`}
            className="inline-flex items-center gap-2 font-semibold text-primary hover:underline"
          >
            View details
            <span className="sr-only">of {title}</span>
            <ArrowRight aria-hidden className="size-4" />
          </Link>
        )}
      </div>
    </Card>
  );
}
