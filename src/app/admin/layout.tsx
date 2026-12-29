import { Suspense } from 'react';
import { AdminSidebar } from '@/components/layout/admin-sidebar';
import { listVerifications, orUndefined } from '@/lib/admin/queries';
import { requireRole } from '@/lib/auth/session';

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await requireRole('ADMIN');
  return (
    <div className="min-h-dvh lg:flex">
      <AdminSidebar
        user={user}
        pending={
          <Suspense fallback={null}>
            <PendingCount />
          </Suspense>
        }
      />
      <main className="flex min-w-0 flex-1 flex-col gap-6 px-4 pt-6 pb-12 lg:px-10 lg:pt-10">
        {children}
      </main>
    </div>
  );
}

/** Verification requests waiting for a decision. */
async function PendingCount() {
  const requests = await orUndefined(listVerifications());
  const count = requests?.filter((request) => request.status === 'PENDING').length;
  if (!count) return null;
  return (
    <span className="rounded-full bg-accent-tint px-2 py-0.5 text-note-s font-semibold text-accent-ink">
      {count}
      <span className="sr-only"> waiting</span>
    </span>
  );
}
