'use client';

import { SearchBox } from '@/components/admin/search-box';
import { Select } from '@/components/ui/field';
import { useQueryFilters } from '@/hooks/use-query-filters';
import { auditEntities } from '@/lib/admin/filters';

export function AuditToolbar({ entity }: { entity: string }) {
  const { setFilters } = useQueryFilters();
  return (
    <div className="flex flex-col gap-3 md:flex-row">
      <SearchBox placeholder="Search by action, such as refunded" />
      <div className="md:w-60">
        <Select
          label="Area"
          hideLabel
          value={entity}
          onChange={(event) => setFilters({ entity: event.target.value })}
        >
          <option value="">All areas</option>
          {Object.entries(auditEntities).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </Select>
      </div>
    </div>
  );
}
