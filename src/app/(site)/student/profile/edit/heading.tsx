import Link from 'next/link';
import { ChevronRight } from 'lucide-react';

export const editHeading = {
  title: 'Edit profile',
  description: 'Every field is optional. Fuller profiles are easier to shortlist.',
  breadcrumb: (
    <nav aria-label="Breadcrumb">
      <ol className="flex items-center gap-2 text-body-s">
        <li>
          <Link href="/student/profile" className="text-caption hover:text-ink">
            My profile
          </Link>
        </li>
        <li aria-hidden>
          <ChevronRight className="size-3.5" />
        </li>
        <li aria-current="page" className="font-medium text-ink-2">
          Edit profile
        </li>
      </ol>
    </nav>
  ),
};
