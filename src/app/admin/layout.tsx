import { AdminSidebar } from '@/components/layout/admin-sidebar';
import { requireRole } from '@/lib/auth/session';

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await requireRole('ADMIN');
  return (
    <div className="min-h-dvh lg:flex">
      <AdminSidebar user={user} />
      <main className="flex min-w-0 flex-1 flex-col gap-6 px-4 py-8 lg:px-10">{children}</main>
    </div>
  );
}
