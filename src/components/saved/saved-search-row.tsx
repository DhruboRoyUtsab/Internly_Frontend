'use client';

import { useOptimistic, useState, useTransition } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Plus, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { useAction } from '@/components/action-page';
import { FormAlert } from '@/components/auth/form-parts';
import { Button } from '@/components/ui/button';
import { chipStyles } from '@/components/ui/display';
import { Modal } from '@/components/ui/modal';
import { Switch } from '@/components/ui/switch';
import { api } from '@/lib/api/client';
import { ApiError } from '@/lib/api/envelope';
import { filterChips, searchHref } from '@/lib/saved/saved';
import type { SavedSearch } from '@/lib/saved/types';
import { SearchDialog } from './search-dialog';

export function NewSearchButton() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button className="w-full sm:w-auto" onClick={() => setOpen(true)}>
        New search
        <Plus aria-hidden />
      </Button>
      {open && <SearchDialog onClose={() => setOpen(false)} />}
    </>
  );
}

export function SavedSearchRow({ search }: { search: SavedSearch }) {
  const [open, setOpen] = useState<'edit' | 'delete'>();
  const close = () => setOpen(undefined);
  const chips = filterChips(search.filters);

  return (
    <li className="flex flex-col gap-3 border-b border-line p-4 last:border-0 sm:p-6 md:flex-row md:items-center md:justify-between md:gap-6">
      <div className="flex min-w-0 flex-col gap-3">
        <h2 className="font-sans text-body-s font-semibold wrap-anywhere">
          <Link href={searchHref(search.filters)} className="hover:text-primary hover:underline">
            {search.name}
          </Link>
        </h2>
        <ul className="flex flex-wrap gap-2">
          {(chips.length > 0 ? chips : ['All internships']).map((chip) => (
            <li key={chip} className={chipStyles}>
              <span className="truncate">{chip}</span>
            </li>
          ))}
        </ul>
      </div>
      <div className="flex shrink-0 items-center gap-2">
        <AlertSwitch search={search} />
        <Button
          variant="ghost"
          size="m"
          className="ml-auto md:ml-2"
          onClick={() => setOpen('edit')}
        >
          Edit
          <span className="sr-only">{search.name}</span>
        </Button>
        <Button
          variant="secondary"
          size="icon"
          aria-label={`Delete ${search.name}`}
          className="text-danger"
          onClick={() => setOpen('delete')}
        >
          <Trash2 aria-hidden />
        </Button>
      </div>
      {open === 'edit' && <SearchDialog search={search} onClose={close} />}
      {open === 'delete' && <DeleteSearch search={search} onClose={close} />}
    </li>
  );
}

function AlertSwitch({ search }: { search: SavedSearch }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [on, setOn] = useOptimistic(search.alertEnabled);

  const toggle = () =>
    start(async () => {
      setOn(!on);
      try {
        await api(`/saved-searches/${search.id}/alert-toggle`, { method: 'PATCH' });
      } catch (error) {
        toast.error(
          error instanceof ApiError ? error.message : 'Check your connection and try again.',
        );
      }
      // Shows the saved state either way.
      start(() => router.refresh());
    });

  return (
    <label className="flex items-center gap-2 text-body-s text-ink-2">
      <span>
        Alerts {on ? 'on' : 'off'}
        <span className="sr-only"> for {search.name}</span>
      </span>
      <Switch checked={on} onChange={toggle} disabled={pending} />
    </label>
  );
}

function DeleteSearch({ search, onClose }: { search: SavedSearch; onClose: () => void }) {
  const { run, pending, error } = useAction(onClose);
  const remove = async () => {
    try {
      await api(`/saved-searches/${search.id}`, { method: 'DELETE' });
    } catch (reason) {
      // Already deleted, e.g. in another tab: what was asked for.
      if (!(reason instanceof ApiError && reason.status === 404)) throw reason;
    }
  };

  return (
    <Modal
      open
      onClose={onClose}
      title="Delete this search?"
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={pending}>
            Cancel
          </Button>
          <Button
            variant="danger"
            loading={pending}
            onClick={() => run(remove, { title: 'Search deleted' })}
          >
            Delete search
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-5">
        <p className="wrap-anywhere text-ink-2">“{search.name}” and its alerts will be removed.</p>
        <FormAlert message={error} />
      </div>
    </Modal>
  );
}
