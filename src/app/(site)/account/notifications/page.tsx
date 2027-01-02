import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { Bell } from 'lucide-react';
import { LoadError } from '@/components/admin/load-error';
import { MarkAllRead } from '@/components/notifications/mark-all-read';
import { NotificationRow } from '@/components/notifications/notification-row';
import { PageHeading } from '@/components/ui/display';
import { FilterTabs } from '@/components/ui/filter-tabs';
import { EmptyState } from '@/components/ui/states';
import { Pagination } from '@/components/ui/table';
import { PAGE_SIZE, queryString } from '@/lib/admin/filters';
import { orUndefined } from '@/lib/admin/queries';
import { requireUser } from '@/lib/auth/session';
import { notificationFilters, notificationTabs } from '@/lib/notifications/notifications';
import { countUnread, listNotifications } from '@/lib/notifications/queries';

export const metadata: Metadata = { title: 'Notifications' };

const PATH = '/account/notifications';

export default async function NotificationsPage({
  searchParams,
}: PageProps<'/account/notifications'>) {
  const [user, query] = await Promise.all([requireUser(), searchParams]);
  const { show, page } = notificationFilters.parse(query);
  const [unread, list] = await Promise.all([
    orUndefined(countUnread()),
    orUndefined(listNotifications({ show, page, limit: PAGE_SIZE })),
  ]);
  const recruiter = user.role === 'RECRUITER';
  const none = !show && list?.meta.total === 0;

  if (list && list.items.length === 0 && list.meta.total > 0) {
    // The last one on this page was deleted, or the page number was typed by hand.
    redirect(`${PATH}?${queryString({ show, page: list.meta.totalPages })}`);
  }

  return (
    <>
      <PageHeading
        title="Notifications"
        description={
          unread
            ? `${unread} unread`
            : unread === 0 && list && !none
              ? 'You are all caught up.'
              : recruiter
                ? 'Updates about your applicants.'
                : 'Updates about your applications.'
        }
        action={!!unread && <MarkAllRead />}
      />
      {!none && (
        <FilterTabs
          label="Show"
          pathname={PATH}
          param="show"
          value={show}
          options={notificationTabs}
        />
      )}
      {!list ? (
        <LoadError what="your notifications" />
      ) : none ? (
        <EmptyState icon={Bell} title="No notifications yet">
          {recruiter
            ? 'We tell you here when a student applies.'
            : 'We tell you here when an application changes.'}
        </EmptyState>
      ) : list.meta.total === 0 ? (
        <EmptyState icon={Bell} title={`No ${show} notifications`}>
          {show === 'unread'
            ? 'You have read everything.'
            : 'Notifications you have read show up here.'}
        </EmptyState>
      ) : (
        <div>
          <ul className="rounded-lg border border-line bg-surface shadow-card">
            {list.items.map((notification) => (
              <NotificationRow key={notification.id} notification={notification} />
            ))}
          </ul>
          <Pagination
            meta={list.meta}
            pathname={PATH}
            query={show ? { show } : {}}
            noun={list.meta.total === 1 ? 'notification' : 'notifications'}
          />
        </div>
      )}
    </>
  );
}
