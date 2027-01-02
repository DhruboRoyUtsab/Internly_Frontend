import { ExternalLink, FileText } from 'lucide-react';
import { buttonStyles } from '@/components/ui/button';
import { IconTile } from '@/components/ui/display';
import { formatShortDate } from '@/lib/format';
import type { Verification } from '@/lib/student/types';
import { documentLink, submittedAt } from '@/lib/student/verification';

/** The submitted document with a button to open it. For its owner and for admins. */
export function DocumentRow({ request }: { request: Verification }) {
  const { name, href } = documentLink(request);
  return (
    <div className="flex items-center gap-4 rounded-md bg-page p-4">
      {/* On phones the file name needs the space. */}
      <span className="hidden sm:block">
        <IconTile icon={FileText} />
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-body-s font-semibold" title={name}>
          {name}
        </p>
        <p className="text-note text-caption">Submitted {formatShortDate(submittedAt(request))}</p>
      </div>
      {href && (
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className={buttonStyles({ variant: 'secondary', size: 'm' })}
        >
          Open
          <ExternalLink aria-hidden />
          <span className="sr-only">{name} in a new tab</span>
        </a>
      )}
    </div>
  );
}
