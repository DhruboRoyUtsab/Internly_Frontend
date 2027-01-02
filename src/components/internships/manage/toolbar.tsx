'use client';

import { SearchBox } from '@/components/admin/search-box';
import { Select } from '@/components/ui/field';
import { useQueryFilters } from '@/hooks/use-query-filters';
import type { ManageFilters } from '@/lib/internships/manage';

export function InternshipToolbar({ workMode, visibility, sortBy }: ManageFilters) {
  const { setFilters } = useQueryFilters();
  return (
    <div className="flex flex-col gap-3 xl:flex-row">
      <SearchBox placeholder="Search by title or company" />
      <div className="grid gap-3 sm:grid-cols-3 xl:w-[520px]">
        <Select
          label="Work mode"
          hideLabel
          value={workMode}
          onChange={(event) => setFilters({ workMode: event.target.value })}
        >
          <option value="">All modes</option>
          <option value="ONSITE">On-site</option>
          <option value="HYBRID">Hybrid</option>
          <option value="REMOTE">Remote</option>
        </Select>
        <Select
          label="Visible to"
          hideLabel
          value={visibility}
          onChange={(event) => setFilters({ visibility: event.target.value })}
        >
          <option value="">Any audience</option>
          <option value="STANDARD">Everyone</option>
          <option value="PREMIUM_EXCLUSIVE">Premium only</option>
        </Select>
        <Select
          label="Sort by"
          hideLabel
          value={sortBy}
          onChange={(event) => setFilters({ sortBy: event.target.value })}
        >
          <option value="">Newest first</option>
          <option value="DEADLINE">Closing soon</option>
        </Select>
      </div>
    </div>
  );
}
