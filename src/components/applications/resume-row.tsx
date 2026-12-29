import { FileText } from 'lucide-react';
import { buttonStyles } from '@/components/ui/button';
import { IconTile } from '@/components/ui/display';
import type { Application } from '@/lib/applications/types';
import { formatBytes } from '@/lib/format';

/** The resume sent with an application. For the student and for the recruiter. */
export function ResumeRow({
  application: { id, resumeFile },
}: {
  application: Pick<Application, 'id' | 'resumeFile'>;
}) {
  if (!resumeFile) {
    return <p className="text-body-s text-caption">No resume was sent with this application.</p>;
  }
  return (
    <div className="flex items-center gap-4">
      <IconTile icon={FileText} />
      <div className="min-w-0 flex-1">
        <p className="text-body-s font-semibold wrap-anywhere">{resumeFile.fileName}</p>
        <p className="text-note text-caption">PDF · {formatBytes(resumeFile.size)}</p>
      </div>
      <a
        href={`/api/backend/applications/${id}/resume`}
        target="_blank"
        rel="noopener noreferrer"
        className={buttonStyles({ variant: 'secondary', size: 'm' })}
      >
        Open
        <span className="sr-only">{resumeFile.fileName} in a new tab</span>
      </a>
    </div>
  );
}
