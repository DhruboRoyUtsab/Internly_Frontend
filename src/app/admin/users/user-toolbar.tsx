'use client';

import { SearchBox } from '@/components/admin/search-box';
import { Select } from '@/components/ui/field';
import { useQueryFilters } from '@/hooks/use-query-filters';

export function UserToolbar({ role, status }: { role: string; status: string }) {
  const { setFilters } = useQueryFilters();
  return (
    <div className="flex flex-col gap-3 md:flex-row">
      <SearchBox placeholder="Search by name or email" />
      <div className="grid grid-cols-2 gap-3 md:w-80">
        <Select
          label="Role"
          hideLabel
          value={role}
          onChange={(event) => setFilters({ role: event.target.value })}
        >
          <option value="">All roles</option>
          <option value="STUDENT">Students</option>
          <option value="RECRUITER">Recruiters</option>
          <option value="ADMIN">Admins</option>
        </Select>
        <Select
          label="Status"
          hideLabel
          value={status}
          onChange={(event) => setFilters({ status: event.target.value })}
        >
          <option value="">Any status</option>
          <option value="ACTIVE">Active</option>
          <option value="SUSPENDED">Suspended</option>
        </Select>
      </div>
    </div>
  );
}
