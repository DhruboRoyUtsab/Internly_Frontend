import Link from 'next/link';
import { ArrowRight, Calendar } from 'lucide-react';
import { SaveButton } from '@/components/student/save-button';
import { Badge } from '@/components/ui/display';
import { formatShortDate } from '@/lib/format';
import { placeOf, workModeNames } from '@/lib/internships/format';
import type { PublicInternship } from '@/lib/internships/types';

/** The company's first letter, in place of a logo. */
export function CompanyTile({ name, large = false }: { name: string; large?: boolean }) {
  return (
    <span
      aria-hidden
      className={
        large
          ? 'grid size-[72px] shrink-0 place-items-center rounded-lg border border-line bg-page font-heading text-h1 text-primary-dark'
          : 'grid size-12 shrink-0 place-items-center rounded-sm border border-line bg-page font-heading text-h3 text-primary-dark'
      }
    >
      {name.trim().charAt(0).toUpperCase()}
    </span>
  );
}

export function InternshipCard({
  internship,
  saved,
}: {
  internship: PublicInternship;
  /** Shows the bookmark. Leave it out for visitors who cannot save internships. */
  saved?: boolean;
}) {
  const { id, title, companyName, duration, deadline, workMode, isPremiumExclusive } = internship;
  return (
    <article className="relative flex min-w-0 flex-col gap-4 rounded-lg border border-line bg-surface p-5 shadow-card transition-colors focus-within:border-primary hover:border-line-strong">
      <div className="flex items-start gap-4">
        <CompanyTile name={companyName} />
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <h3 className="font-sans text-body font-semibold wrap-break-word">
            {/* The link covers the whole card. */}
            <Link href={`/internships/${id}`} className="after:absolute after:inset-0">
              {title}
            </Link>
          </h3>
          <p className="text-body-s wrap-break-word text-caption">
            {companyName} · {placeOf(internship)}
          </p>
        </div>
        {saved !== undefined && (
          // Above the link that covers the card.
          <div className="relative">
            <SaveButton internshipId={id} name={title} initialSaved={saved} icon />
          </div>
        )}
      </div>
      <div className="flex flex-wrap gap-2">
        <Badge>{workModeNames[workMode]}</Badge>
        {duration && <Badge>{duration}</Badge>}
        {isPremiumExclusive && <Badge tone="warning">Premium only</Badge>}
      </div>
      <div className="mt-auto flex items-center gap-2 border-t border-line pt-4 text-body-s">
        <Calendar aria-hidden className="size-4 shrink-0" />
        <p className="flex-1 text-ink-2">Apply by {formatShortDate(deadline)}</p>
        <span aria-hidden className="flex items-center gap-2 font-semibold text-primary">
          View details
          <ArrowRight className="size-4" />
        </span>
      </div>
    </article>
  );
}
