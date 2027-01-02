import type { ComponentProps } from 'react';
import { ActionPage } from '@/components/action-page';

export { useAction as useAdminAction, type Notice } from '@/components/action-page';

/** The smaller heading of the admin pages. */
export function AdminPage(props: Omit<ComponentProps<typeof ActionPage>, 'compact'>) {
  return <ActionPage compact {...props} />;
}
