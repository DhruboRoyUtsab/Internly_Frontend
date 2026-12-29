import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { Suspense } from 'react';
import { ArrowRight, Bookmark, Search } from 'lucide-react';
import { ActionPage } from '@/components/action-page';
import { LoadError } from '@/components/admin/load-error';
import { SavedInternshipCard } from '@/components/saved/saved-internship-card';
import { NewSearchButton, SavedSearchRow } from '@/components/saved/saved-search-row';
import { buttonStyles } from '@/components/ui/button';
import { FilterTabs } from '@/components/ui/filter-tabs';
import { CardSkeleton, EmptyState, ListSkeleton } from '@/components/ui/states';
import { Pagination } from '@/components/ui/table';
import type { PageMeta } from '@/lib/api/envelope';
import { PAGE_SIZE, queryString } from '@/lib/admin/filters';
import { orUndefined } from '@/lib/admin/queries';
import { listSavedInternships, listSavedSearches } from '@/lib/saved/queries';
import { savedFilters } from '@/lib/saved/saved';
import { savedHeading } from './heading';

export const metadata: Metadata = { title: savedHeading.title };

const PATH = '/student/saved';

export default async function SavedPage({ searchParams }: PageProps<'/student/saved'>) {
  const { tab, page } = savedFilters.parse(await searchParams);
  const searches = tab === 'searches';
  return (
    // A new key: the result of an action on one tab does not belong on the other.
    <ActionPage key={tab} {...savedHeading} action={searches && <NewSearchButton />}>
      <FilterTabs
        label="Saved items"
        pathname={PATH}
        param="tab"
        value={tab}
        options={[
          { value: '', label: 'Internships' },
          { value: 'searches', label: 'Searches' },
        ]}
      />
      <Suspense key={page} fallback={searches ? <ListSkeleton rows={3} /> : <CardsSkeleton />}>
        {searches ? <Searches page={page} /> : <Internships page={page} />}
      </Suspense>
    </ActionPage>
  );
}

/** After the last item of a page was removed, or a page number typed by hand. */
function leaveEmptyPage(items: unknown[], { total, totalPages }: PageMeta, tab: string) {
  if (total > 0 && items.length === 0) {
    redirect(`${PATH}?${queryString({ tab, page: totalPages })}`);
  }
}

async function Internships({ page }: { page: number }) {
  const list = await orUndefined(listSavedInternships({ page, limit: PAGE_SIZE }));
  if (!list) return <LoadError what="your saved internships" />;
  const { items, meta } = list;
  leaveEmptyPage(items, meta, '');

  if (meta.total === 0) {
    return (
      <EmptyState
        icon={Bookmark}
        title="Nothing saved yet"
        action={
          <Link href="/internships" className={buttonStyles()}>
            Browse internships
            <ArrowRight aria-hidden />
          </Link>
        }
      >
        Tap the bookmark on any internship to keep it here.
      </EmptyState>
    );
  }
  return (
    <div>
      <ul className="grid gap-5 md:grid-cols-2">
        {items.map((saved) => (
          <li key={saved.id} className="min-w-0">
            <SavedInternshipCard saved={saved} />
          </li>
        ))}
      </ul>
      <Pagination
        meta={meta}
        pathname={PATH}
        noun={meta.total === 1 ? 'internship' : 'internships'}
      />
    </div>
  );
}

async function Searches({ page }: { page: number }) {
  const list = await orUndefined(listSavedSearches({ page, limit: PAGE_SIZE }));
  if (!list) return <LoadError what="your searches" />;
  const { items, meta } = list;
  leaveEmptyPage(items, meta, 'searches');

  if (meta.total === 0) {
    return (
      <EmptyState icon={Search} title="No saved searches yet">
        Save a search to run it again and get alerts.
      </EmptyState>
    );
  }
  return (
    <div>
      <ul className="rounded-lg border border-line bg-surface shadow-card">
        {items.map((search) => (
          <SavedSearchRow key={search.id} search={search} />
        ))}
      </ul>
      <Pagination
        meta={meta}
        pathname={PATH}
        query={{ tab: 'searches' }}
        noun={meta.total === 1 ? 'search' : 'searches'}
      />
    </div>
  );
}

function CardsSkeleton() {
  return (
    <div className="grid gap-5 md:grid-cols-2">
      <CardSkeleton />
      <CardSkeleton />
      <CardSkeleton />
      <CardSkeleton />
    </div>
  );
}
