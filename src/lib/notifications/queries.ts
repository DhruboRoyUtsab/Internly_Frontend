import 'server-only';
import { getList, type ListQuery } from '@/lib/api/lists';
import { serverApi } from '@/lib/api/server';
import type { Notification } from './notifications';

export const listNotifications = ({ show, ...query }: ListQuery & { show: string }) =>
  getList<Notification>('/notifications', {
    ...query,
    isRead: show && String(show === 'read'),
  });

export async function countUnread(): Promise<number> {
  return (await serverApi<{ unreadCount: number }>('/notifications/unread-count')).unreadCount;
}
