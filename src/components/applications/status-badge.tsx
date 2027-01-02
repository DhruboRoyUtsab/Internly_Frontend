import { Badge } from '@/components/ui/display';
import { applicationBadges } from '@/lib/applications/status';
import type { ApplicationStatus } from '@/lib/applications/types';

export function StatusBadge({ status }: { status: ApplicationStatus }) {
  const { tone, label } = applicationBadges[status];
  return (
    <Badge tone={tone} dot>
      {label}
    </Badge>
  );
}
