import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { Suspense } from 'react';
import { LoadError } from '@/components/admin/load-error';
import { InternshipCard } from '@/components/internships/internship-card';
import { Band } from '@/components/layout/band';
import { buttonStyles } from '@/components/ui/button';
import { Alert } from '@/components/ui/display';
import { EmptyState, Skeleton } from '@/components/ui/states';
import { Pagination } from '@/components/ui/table';
import { queryString } from '@/lib/admin/filters';
import { savedIdsFor } from '@/lib/applications/queries';
import { BROWSE_PAGE_SIZE, browseFilters, type BrowseFilters } from '@/lib/internships/filters';
import { browseInternships } from '@/lib/internships/queries';
import type { AccessTier } from '@/lib/internships/types';
import { ResultControls } from './result-controls';
import { CardGridSkeleton } from './skeletons';
import { SearchRow } from './search-row';

export const metadata: Metadata = {
  title: 'Browse internships',
  description: 'Open internships across Bangladesh. Search by title, skill, company or location.',
};

// Rendered on each request (SSR): the results follow the URL, and what may be shown follows
// the signed-in user. The page frame streams first; the results arrive inside Suspense.
export default async function BrowsePage({ searchParams }: PageProps<'/internships'>) {
  const filters = browseFilters.parse(await searchParams);
  const query = queryString({ ...filters, limit: BROWSE_PAGE_SIZE });

  return (
    <>
      <Band className="-mt-8 flex flex-col gap-6 py-10 text-surface before:bg-primary lg:-mt-10 lg:py-12">
        <div className="flex flex-col gap-2">
          <h1 className="text-display">Browse internships</h1>
          <Suspense
            key={query}
            fallback={<Skeleton className="h-6.5 w-72 max-w-full opacity-30" />}
          >
            <Summary query={query} filtered={isFiltered(filters)} />
          </Suspense>
        </div>
        <div className="text-ink">
          <Suspense fallback={<Skeleton className="h-12 opacity-30" />}>
            <SearchRow />
          </Suspense>
        </div>
      </Band>

      <div className="flex flex-col gap-5">
        <Suspense fallback={<Skeleton className="h-12" />}>
          <ResultControls />
        </Suspense>
        <Suspense key={query} fallback={<CardGridSkeleton />}>
          <Results query={query} filters={filters} />
        </Suspense>
      </div>
    </>
  );
}

const isFiltered = ({ search, location, workMode }: BrowseFilters) =>
  Boolean(search || location || workMode);

async function Summary({ query, filtered }: { query: string; filtered: boolean }) {
  const result = await browseInternships(query).catch(() => null);
  const total = result?.meta.total;
  const count = `${total} ${total === 1 ? 'internship' : 'internships'}`;
  return (
    <p className="text-body-l text-primary-tint" aria-live="polite">
      {total === undefined
        ? 'Open internships across Bangladesh.'
        : filtered
          ? `${count} match your search.`
          : `${count} open. New ones appear first.`}
    </p>
  );
}

const notices: Partial<Record<AccessTier, { title: string; text: string }>> = {
  GUEST: {
    title: 'You are viewing previews',
    text: 'Sign in as a Premium student to see stipend, openings, skills and recruiter details.',
  },
  FREE: {
    title: 'You are on the free plan',
    text: 'Upgrade to Premium to see stipend, openings, skills and recruiter details.',
  },
};

async function Results({ query, filters }: { query: string; filters: BrowseFilters }) {
  const result = await browseInternships(query).catch((error) => {
    console.error('Could not load internships', error);
    return null;
  });
  if (!result) return <LoadError what="internships" />;

  const { data, meta } = result;
  if (meta.total === 0) {
    return (
      <EmptyState
        title={isFiltered(filters) ? 'No internships match' : 'No open internships right now'}
        action={
          isFiltered(filters) && (
            <Link href="/internships" className={buttonStyles({ size: 'm' })}>
              Clear filters
            </Link>
          )
        }
      >
        {isFiltered(filters)
          ? 'Try a shorter keyword or remove a filter.'
          : 'New ones appear here as soon as recruiters post them.'}
      </EmptyState>
    );
  }
  // A page number typed by hand, or internships that closed in the meantime.
  if (data.length === 0) {
    redirect(`/internships?${queryString({ ...filters, page: meta.totalPages })}`);
  }

  const saved = await savedIdsFor(meta.access.tier);
  const notice = notices[meta.access.tier];
  const { search, location, workMode, sortBy } = filters;
  return (
    <>
      {notice && <Alert title={notice.title}>{notice.text}</Alert>}
      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {data.map((internship) => (
          <InternshipCard
            key={internship.id}
            internship={internship}
            saved={saved?.has(internship.id)}
          />
        ))}
      </div>
      <Pagination
        meta={meta}
        pathname="/internships"
        query={Object.fromEntries(
          Object.entries({ search, location, workMode, sortBy }).filter(([, value]) => value),
        )}
        noun="internships"
      />
    </>
  );
}
