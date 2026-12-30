'use client';

import { useTransition } from 'react';
import { usePathname } from 'next/navigation';
import { LogOut } from 'lucide-react';
import { toast } from 'sonner';
import { useSession } from '@/components/session-provider';
import { Button } from '@/components/ui/button';

function useSignOut() {
  const { signOut } = useSession();
  const [pending, startTransition] = useTransition();
  const start = (path?: string) =>
    startTransition(async () => {
      try {
        await signOut(path);
      } catch {
        toast.error('Could not sign out. Please try again.');
      }
    });
  return { pending, start };
}

export function SignOutButton() {
  const { pending, start } = useSignOut();
  return (
    <button
      type="button"
      disabled={pending}
      onClick={() => start()}
      className="flex h-11 w-full items-center gap-3 rounded-md px-3 text-body-s font-medium text-ink-2 hover:bg-page"
    >
      <LogOut aria-hidden className="size-[18px] text-caption" />
      Sign out
    </button>
  );
}

/** Signs out, and returns to this page once the user signs in with an account that may see it. */
export function SwitchAccountButton() {
  const { pending, start } = useSignOut();
  const pathname = usePathname();
  return (
    <Button
      variant="secondary"
      loading={pending}
      onClick={() => start(`/login?next=${encodeURIComponent(pathname)}`)}
    >
      Switch account
    </Button>
  );
}
