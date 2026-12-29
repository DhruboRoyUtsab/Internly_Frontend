'use client';

import { useEffect, useId } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { Briefcase, Clock, MapPin, Search } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { useAction } from '@/components/action-page';
import { FormAlert } from '@/components/auth/form-parts';
import { Button } from '@/components/ui/button';
import { Input, Select } from '@/components/ui/field';
import { Modal } from '@/components/ui/modal';
import { SwitchRow } from '@/components/ui/switch';
import { api } from '@/lib/api/client';
import { workModes } from '@/lib/applications/status';
import { sortLabels, toFormValues, toRequest } from '@/lib/saved/saved';
import type { SavedSearch } from '@/lib/saved/types';
import { savedSearchSchema, type SavedSearchValues } from '@/lib/validation/saved-search';

/** Without `search` it saves a new one. */
export function SearchDialog({ search, onClose }: { search?: SavedSearch; onClose: () => void }) {
  const formId = useId();
  const { run, pending, error } = useAction(onClose);
  const form = useForm<SavedSearchValues>({
    resolver: zodResolver(savedSearchSchema),
    defaultValues: toFormValues(search),
  });
  const { errors } = form.formState;
  // The dialog itself would focus its close button.
  const { setFocus } = form;
  useEffect(() => setFocus('name'), [setFocus]);

  const submit = form.handleSubmit((values) =>
    run(
      () =>
        api(search ? `/saved-searches/${search.id}` : '/saved-searches', {
          method: search ? 'PATCH' : 'POST',
          body: toRequest(values),
        }),
      {
        title: search ? 'Search updated' : 'Search saved',
        text: `Alerts are ${values.alertEnabled ? 'on' : 'off'} for “${values.name}”.`,
      },
    ),
  );

  return (
    <Modal
      open
      onClose={onClose}
      title={search ? 'Edit search' : 'Save a search'}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={pending}>
            Cancel
          </Button>
          <Button type="submit" form={formId} loading={pending}>
            {search ? 'Save changes' : 'Save search'}
          </Button>
        </>
      }
    >
      <form
        id={formId}
        method="post"
        noValidate
        onSubmit={submit}
        className="grid gap-5 sm:grid-cols-2"
      >
        <div className="sm:col-span-2">
          <Input
            label="Name"
            placeholder="Name this search"
            error={errors.name?.message}
            {...form.register('name')}
          />
        </div>
        <Input
          label="Keyword"
          icon={Search}
          placeholder="Any"
          error={errors.search?.message}
          {...form.register('search')}
        />
        <Input
          label="Location"
          icon={MapPin}
          placeholder="Any"
          error={errors.location?.message}
          {...form.register('location')}
        />
        <Select label="Work mode" icon={Briefcase} {...form.register('workMode')}>
          <option value="">Any</option>
          {Object.entries(workModes).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </Select>
        <Select label="Sort by" icon={Clock} {...form.register('sortBy')}>
          {Object.entries(sortLabels).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </Select>
        <SwitchRow
          title="Turn on alerts"
          text="You can change this later."
          className="sm:col-span-2"
          {...form.register('alertEnabled')}
        />
        {error && (
          <div className="sm:col-span-2">
            <FormAlert message={error} />
          </div>
        )}
      </form>
    </Modal>
  );
}
