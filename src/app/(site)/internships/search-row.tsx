'use client';

import { MapPin, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/field';
import { useSearchFields } from '@/hooks/use-search-fields';

const keys = ['search', 'location'] as const;

export function SearchRow() {
  const { values, change, search, isPending } = useSearchFields(keys);
  return (
    <form
      role="search"
      className="flex flex-col gap-3 sm:flex-row sm:items-center"
      onSubmit={(event) => {
        event.preventDefault();
        search();
      }}
    >
      <div className="min-w-0 flex-1">
        <Input
          type="search"
          label="Job title, skill or company"
          placeholder="Job title, skill or company"
          hideLabel
          icon={Search}
          maxLength={100}
          value={values.search}
          onChange={(event) => change('search', event.target.value)}
        />
      </div>
      <div className="sm:w-60 lg:w-[360px]">
        <Input
          label="Location"
          placeholder="Location"
          hideLabel
          icon={MapPin}
          maxLength={100}
          value={values.location}
          onChange={(event) => change('location', event.target.value)}
        />
      </div>
      <Button type="submit" variant="accent" loading={isPending}>
        Search
      </Button>
    </form>
  );
}
