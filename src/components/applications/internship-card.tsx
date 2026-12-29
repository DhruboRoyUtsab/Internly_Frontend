import { Card, Detail } from '@/components/ui/display';
import { workplace } from '@/lib/applications/status';
import type { InternshipSummary } from '@/lib/applications/types';
import { formatDate } from '@/lib/format';

/** The side card that says which internship this is about. */
export function InternshipCard({
  title,
  internship,
}: {
  title: string;
  internship: InternshipSummary | null;
}) {
  return (
    <Card className="flex flex-col gap-4">
      <h2 className="text-h3">{title}</h2>
      {internship ? (
        <dl className="flex flex-col gap-4">
          <Detail label="Internship">{internship.title}</Detail>
          <Detail label="Company">{internship.companyName}</Detail>
          <Detail label="Work mode">{workplace(internship)}</Detail>
          <Detail label="Apply by">{formatDate(internship.deadline)}</Detail>
        </dl>
      ) : (
        <p className="text-body-s text-caption">This internship was removed.</p>
      )}
    </Card>
  );
}
