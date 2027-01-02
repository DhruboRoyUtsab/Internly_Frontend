import { Fragment } from 'react';
import Link from 'next/link';
import { ChevronRight } from 'lucide-react';

/** The pages above this one, then this page. Long names are cut on small screens. */
export function Breadcrumb({
  links,
  current,
}: {
  links: { label: string; href: string }[];
  current: string;
}) {
  return (
    <nav aria-label="Breadcrumb">
      <ol className="flex items-center gap-2 text-body-s">
        {links.map(({ label, href }) => (
          <Fragment key={href}>
            <li className="max-w-40 truncate sm:max-w-none">
              <Link href={href} className="text-caption hover:text-ink">
                {label}
              </Link>
            </li>
            <li aria-hidden>
              <ChevronRight className="size-3.5" />
            </li>
          </Fragment>
        ))}
        <li aria-current="page" className="min-w-0 truncate font-medium text-ink-2">
          {current}
        </li>
      </ol>
    </nav>
  );
}
