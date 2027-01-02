'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Bookmark, BookmarkCheck } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { api } from '@/lib/api/client';
import { ApiError } from '@/lib/api/envelope';
import { cn } from '@/lib/cn';

/** Saves an internship for later, or removes it from the saved ones. */
export function SaveButton({
  internshipId,
  initialSaved,
  icon = false,
  name = 'this internship',
  refresh = true,
}: {
  internshipId: string;
  initialSaved: boolean;
  /** Only the bookmark, for cards. */
  icon?: boolean;
  /** Tells screen readers which card the bookmark belongs to. */
  name?: string;
  /**
   * Reloads the page's data, so going back to a list does not show the old bookmark.
   * Off on the saved list, where the card would disappear before it can be saved again.
   */
  refresh?: boolean;
}) {
  const router = useRouter();
  const [saved, setSaved] = useState(initialSaved);
  const [pending, setPending] = useState(false);

  const toggle = async () => {
    setPending(true);
    try {
      await api(`/saved-internships/${internshipId}`, { method: saved ? 'DELETE' : 'POST' });
    } catch (error) {
      // Already saved (409) or already removed (404), e.g. in another tab: what was asked for.
      const status = error instanceof ApiError ? error.status : 0;
      if (status !== (saved ? 404 : 409)) {
        toast.error(status ? (error as ApiError).message : 'Check your connection and try again.');
        setPending(false);
        return;
      }
    }
    setSaved(!saved);
    setPending(false);
    toast.success(saved ? 'Removed from saved internships' : 'Internship saved');
    if (refresh) router.refresh();
  };

  if (icon) {
    return (
      <Button
        variant="ghost"
        size="icon"
        aria-label={`Save ${name}`}
        aria-pressed={saved}
        disabled={pending}
        onClick={toggle}
      >
        <Bookmark aria-hidden className={cn(saved && 'fill-current')} />
      </Button>
    );
  }

  return (
    <Button variant="secondary" loading={pending} onClick={toggle}>
      {saved ? 'Saved' : 'Save internship'}
      {!pending && (saved ? <BookmarkCheck aria-hidden /> : <Bookmark aria-hidden />)}
    </Button>
  );
}
