'use client';

import { useTransition } from 'react';
import { LogOut } from 'lucide-react';
import { toast } from 'sonner';
import { useSession } from '@/components/session-provider';

export function SignOutButton() {
  const { signOut } = useSession();
  const [isPending, startTransition] = useTransition();

  return (
    <button
      type="button"
      disabled={isPending}
      onClick={() =>
        startTransition(async () => {
          try {
            await signOut();
          } catch {
            toast.error('Could not sign out. Please try again.');
          }
        })
      }
      className="flex h-11 w-full items-center gap-3 rounded-md px-3 text-body-s font-medium text-ink-2 hover:bg-page"
    >
      <LogOut aria-hidden className="size-[18px] text-caption" />
      Sign out
    </button>
  );
}
