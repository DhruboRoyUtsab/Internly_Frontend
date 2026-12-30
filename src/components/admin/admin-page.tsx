'use client';

import {
  createContext,
  useContext,
  useState,
  useTransition,
  type ComponentProps,
  type ReactNode,
} from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { PageHeading } from '@/components/ui/display';
import { SuccessAlert } from '@/components/ui/success-alert';
import { ApiError } from '@/lib/api/envelope';

export interface Notice {
  title: string;
  text: string;
}

const NoticeContext = createContext<(notice: Notice) => void>(() => {});

/** Heading, the result of the last action, and the page's content. */
export function AdminPage({
  children,
  initialNotice,
  ...heading
}: Omit<ComponentProps<typeof PageHeading>, 'compact'> & {
  children: ReactNode;
  /** The result of an action taken on another page; the next action replaces it. */
  initialNotice?: Notice;
}) {
  const [shown, setShown] = useState<{ id: number; notice: Notice } | undefined>(
    initialNotice && { id: 0, notice: initialNotice },
  );
  return (
    <NoticeContext
      value={(notice) => setShown((previous) => ({ id: (previous?.id ?? 0) + 1, notice }))}
    >
      <PageHeading compact {...heading} />
      {shown && (
        // A new key shows and announces the alert again, even with the same text.
        <SuccessAlert key={shown.id} title={shown.notice.title}>
          {shown.notice.text}
        </SuccessAlert>
      )}
      {children}
    </NoticeContext>
  );
}

/**
 * Runs a change, then reloads the page's data and shows the notice at the top.
 * In a dialog pass `onDone` to close it and show `error` inside. Without a dialog,
 * errors become a toast.
 */
export function useAdminAction(onDone?: () => void) {
  const router = useRouter();
  const showNotice = useContext(NoticeContext);
  const [pending, start] = useTransition();
  const [error, setError] = useState<string>();

  const run = (request: () => Promise<unknown>, notice: Notice) =>
    start(async () => {
      setError(undefined);
      try {
        await request();
      } catch (reason) {
        const message =
          reason instanceof ApiError
            ? reason.message
            : 'The server cannot be reached. Please try again.';
        if (onDone) setError(message);
        else toast.error(message);
        return;
      }
      onDone?.();
      showNotice(notice);
      router.refresh();
    });

  return { run, pending, error };
}
