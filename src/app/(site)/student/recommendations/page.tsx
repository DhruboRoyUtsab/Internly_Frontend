import type { Metadata } from 'next';
import Link from 'next/link';
import { Check, Search, Sparkles, User } from 'lucide-react';
import { buttonStyles } from '@/components/ui/button';
import { Badge, Card, PageHeading, chipStyles } from '@/components/ui/display';
import { EmptyState } from '@/components/ui/states';
import { ApiError } from '@/lib/api/envelope';
import { serverApi } from '@/lib/api/server';
import type { Recommendation, Recommendations } from '@/lib/billing/types';
import { cn } from '@/lib/cn';
import { formatShortDate } from '@/lib/format';

export const metadata: Metadata = { title: 'For you' };

const workModes = { ONSITE: 'On site', REMOTE: 'Remote', HYBRID: 'Hybrid' };

/** Null without Premium, which the API answers with 403. */
async function getRecommendations(): Promise<Recommendations | null> {
  try {
    return await serverApi<Recommendations>('/recommendations');
  } catch (error) {
    if (error instanceof ApiError && error.status === 403) return null;
    throw error;
  }
}

export default async function RecommendationsPage() {
  const result = await getRecommendations();
  return (
    <>
      <PageHeading
        title="For you"
        description="Open internships that list the skills in your profile."
      />
      {!result ? (
        <EmptyState
          icon={Sparkles}
          title="Recommendations are part of Premium"
          action={
            <Link href="/pricing" className={buttonStyles()}>
              See Premium
            </Link>
          }
        >
          Premium compares your skills with every open internship and shows the best matches.
        </EmptyState>
      ) : result.needsSkills ? (
        <EmptyState
          icon={User}
          title="Add your skills first"
          action={
            <Link href="/student/profile/edit" className={buttonStyles()}>
              Add skills
            </Link>
          }
        >
          We match internships with the skills in your profile, and yours has none yet.
        </EmptyState>
      ) : result.recommendations.length === 0 ? (
        <EmptyState
          icon={Search}
          title="No matches right now"
          action={
            <div className="flex flex-wrap justify-center gap-3">
              <Link href="/internships" className={buttonStyles()}>
                Browse internships
              </Link>
              <Link href="/student/profile/edit" className={buttonStyles({ variant: 'secondary' })}>
                Edit skills
              </Link>
            </div>
          }
        >
          No open internship lists your skills, apart from those you applied to.
        </EmptyState>
      ) : (
        <ul className="flex flex-col gap-5">
          {result.recommendations.map((item) => (
            <li key={item.internshipId}>
              <RecommendationCard item={item} />
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

function RecommendationCard({ item }: { item: Recommendation }) {
  const deadline =
    item.deadline && !Number.isNaN(Date.parse(item.deadline))
      ? `Apply by ${formatShortDate(item.deadline)}`
      : null;
  const facts = [item.companyName, item.location, deadline];
  const matchingSkills = item.matchingSkills ?? [];
  const missingSkills = item.missingSkills ?? [];
  return (
    <Card className="flex flex-col gap-5">
      <div className="flex items-start justify-between gap-4">
        <div className="flex min-w-0 flex-col gap-2">
          <h2 className="text-h3 wrap-break-word">
            <Link href={`/internships/${item.internshipId}`} className="hover:underline">
              {item.title}
            </Link>
          </h2>
          <p className="text-body-s wrap-break-word text-caption">
            {facts.filter(Boolean).join(' · ')}
          </p>
          {item.workMode && workModes[item.workMode] && (
            <div>
              <Badge>{workModes[item.workMode]}</Badge>
            </div>
          )}
        </div>
        <p className="shrink-0 text-right">
          <span className="block text-h2 text-primary">{item.matchScore}%</span>
          <span className="text-note text-caption">skill match</span>
        </p>
      </div>
      <p className="text-body-s wrap-break-word text-ink-2">{item.explanation}</p>
      <ul aria-label="Skills this internship lists" className="flex flex-wrap gap-2">
        {matchingSkills.map((skill) => (
          <li key={skill} className={cn(chipStyles, 'bg-success-tint text-success')}>
            <Check aria-hidden className="size-4 shrink-0" />
            <span className="min-w-0 wrap-break-word">{skill}</span>
            <span className="sr-only">(you have it)</span>
          </li>
        ))}
        {missingSkills.map((skill) => (
          <li key={skill} className={chipStyles}>
            <span className="min-w-0 wrap-break-word">{skill}</span>
            <span className="sr-only">(not in your profile)</span>
          </li>
        ))}
      </ul>
    </Card>
  );
}
