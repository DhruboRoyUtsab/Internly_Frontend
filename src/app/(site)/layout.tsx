import { SiteFooter } from '@/components/layout/site-footer';
import { SiteHeader } from '@/components/layout/site-header';

/** Header and footer for public, student, recruiter and account pages. */
export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col overflow-x-clip">
      <SiteHeader />
      <main className="mx-auto flex w-full max-w-[1136px] flex-1 flex-col gap-8 px-4 py-8 lg:py-10">
        {children}
      </main>
      <SiteFooter />
    </div>
  );
}
