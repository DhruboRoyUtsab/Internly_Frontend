import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, MapPin, Search } from 'lucide-react';
import { InternshipCard } from '@/components/internships/internship-card';
import { Band } from '@/components/layout/band';
import { buttonStyles } from '@/components/ui/button';
import { Badge, chipStyles } from '@/components/ui/display';
import { EmptyState } from '@/components/ui/states';
import { cn } from '@/lib/cn';
import { formatShortDate } from '@/lib/format';
import { closesToday, placeOf } from '@/lib/internships/format';
import { latestInternships } from '@/lib/internships/queries';
import type { PublicInternship } from '@/lib/internships/types';
import { RecruiterBanner } from './recruiter-banner';

export const metadata: Metadata = {
  title: { absolute: 'Internly · Internships for verified university students' },
};

// Static, rebuilt at most once a minute: everyone sees the same page, and it must load fast.
export const revalidate = 60;

const popular = [
  { label: 'Remote', query: { workMode: 'REMOTE' } },
  { label: 'Hybrid', query: { workMode: 'HYBRID' } },
  { label: 'On-site', query: { workMode: 'ONSITE' } },
  { label: 'Node.js', query: { search: 'Node.js' } },
  { label: 'React', query: { search: 'React' } },
];

const steps = [
  { title: 'Create your profile', text: 'Add your university, skills and interests.' },
  { title: 'Get verified', text: 'Share your student document. An admin checks it.' },
  { title: 'Apply and track', text: 'Send a cover letter and follow each status change.' },
];

export default async function HomePage() {
  const latest = await latestInternships();
  return (
    <>
      <Band className="-mt-8 flex items-center gap-10 border-b border-line py-10 before:border-b before:border-line before:bg-surface lg:-mt-10 lg:py-18 xl:gap-18">
        <div className="flex min-w-0 flex-1 flex-col items-start gap-5">
          <Badge tone="success" dot>
            Every student is verified
          </Badge>
          <h1 className="text-display lg:text-[48px] lg:leading-[56px] lg:tracking-[-1.4px]">
            Find an internship that is worth your time
          </h1>
          <p className="text-body-l text-caption">
            Browse open internships across Bangladesh. Build one profile, get verified once, then
            follow every application.
          </p>
          <SearchForm />
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-body-s text-caption">Popular</span>
            {popular.map(({ label, query }) => (
              <Link
                key={label}
                href={{ pathname: '/internships', query }}
                className={cn(chipStyles, 'rounded-sm font-medium hover:border-line-strong')}
              >
                {label}
              </Link>
            ))}
          </div>
        </div>
        {latest.length > 0 && <Preview internships={latest.slice(0, 3)} />}
      </Band>

      <section aria-labelledby="latest" className="flex flex-col gap-6 lg:pt-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 id="latest" className="text-h1">
            Latest internships
          </h2>
          <Link href="/internships" className={buttonStyles({ variant: 'ghost', size: 'm' })}>
            See all internships
            <ArrowRight aria-hidden />
          </Link>
        </div>
        {latest.length > 0 ? (
          <div className="grid gap-5 md:grid-cols-2">
            {latest.map((internship) => (
              <InternshipCard key={internship.id} internship={internship} />
            ))}
          </div>
        ) : (
          <EmptyState title="No open internships right now">
            New ones appear here as soon as recruiters post them.
          </EmptyState>
        )}
      </section>

      <section aria-labelledby="how" className="flex flex-col gap-6">
        <h2 id="how" className="text-h1">
          How it works
        </h2>
        <ol className="grid gap-5 md:grid-cols-3">
          {steps.map(({ title, text }, index) => (
            <li
              key={title}
              className="flex flex-col gap-4 rounded-lg border border-line bg-surface p-6 shadow-card"
            >
              <span
                aria-hidden
                className="grid size-11 place-items-center rounded-sm bg-accent font-heading text-h3"
              >
                {index + 1}
              </span>
              <div className="flex flex-col gap-1">
                <h3 className="text-h3">{title}</h3>
                <p className="text-body-s text-caption">{text}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <RecruiterBanner />
    </>
  );
}

/** A plain form, so searching works before any script has loaded. */
function SearchForm() {
  const input =
    'h-12 w-full min-w-0 rounded-sm bg-transparent pr-3 pl-11 text-body placeholder:text-caption';
  const icon = 'pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-caption';
  return (
    <form
      role="search"
      action="/internships"
      className="flex w-full flex-col gap-3 rounded-lg border border-line bg-surface p-2 shadow-card sm:flex-row sm:items-center"
    >
      <label className="relative min-w-0 flex-1">
        <span className="sr-only">Job title, skill or company</span>
        <Search aria-hidden className={icon} />
        <input
          type="search"
          name="search"
          maxLength={100}
          placeholder="Job title, skill or company"
          className={input}
        />
      </label>
      <label className="relative border-line sm:w-40 sm:border-l">
        <span className="sr-only">Location</span>
        <MapPin aria-hidden className={icon} />
        <input name="location" maxLength={100} placeholder="Any location" className={input} />
      </label>
      <button type="submit" className={buttonStyles({ variant: 'accent' })}>
        Search
        <ArrowRight aria-hidden />
      </button>
    </form>
  );
}

/** The newest three, on the blue card beside the heading. Wide screens only. */
function Preview({ internships }: { internships: PublicInternship[] }) {
  return (
    <aside
      aria-label="Newest internships"
      className="hidden w-80 shrink-0 flex-col gap-3.5 rounded-lg bg-primary px-7 py-8 shadow-[14px_14px_0_var(--color-accent)] lg:flex xl:w-[400px]"
    >
      {internships.map((internship) => {
        const urgent = closesToday(internship.deadline);
        return (
          <Link
            key={internship.id}
            href={`/internships/${internship.id}`}
            className="flex flex-col gap-0.5 rounded-sm border-l-6 border-accent bg-surface px-4 py-3.5"
          >
            <span className="truncate font-semibold">{internship.title}</span>
            <span className="truncate text-body-s text-caption">
              {internship.companyName}, {placeOf(internship)}
            </span>
            <span
              className={cn('text-body-s font-semibold', urgent ? 'text-warning' : 'text-primary')}
            >
              {urgent ? 'Closes today' : `Apply by ${formatShortDate(internship.deadline)}`}
            </span>
          </Link>
        );
      })}
    </aside>
  );
}
