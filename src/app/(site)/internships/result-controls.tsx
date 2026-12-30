'use client';

import { Select } from '@/components/ui/field';
import { useQueryFilters } from '@/hooks/use-query-filters';
import { cn } from '@/lib/cn';

const modes = [
  { value: '', label: 'Any work mode' },
  { value: 'ONSITE', label: 'On-site' },
  { value: 'HYBRID', label: 'Hybrid' },
  { value: 'REMOTE', label: 'Remote' },
];

/** Work mode and order. Chips on wide screens, a list on small ones. */
export function ResultControls() {
  const { searchParams, setFilters } = useQueryFilters();
  const mode = searchParams.get('workMode') ?? '';

  return (
    <div className="flex items-center gap-2">
      <div role="group" aria-label="Work mode" className="hidden gap-2 sm:flex">
        {modes.map(({ value, label }) => (
          <button
            key={value}
            type="button"
            aria-pressed={mode === value}
            onClick={() => setFilters({ workMode: value })}
            className={cn(
              'h-10 rounded-sm border px-3 text-body-s font-medium',
              mode === value
                ? 'border-primary bg-primary text-surface'
                : 'border-line bg-page text-ink-2 hover:border-line-strong',
            )}
          >
            {label}
          </button>
        ))}
      </div>
      <div className="flex-1 sm:hidden">
        <Select
          label="Work mode"
          hideLabel
          value={mode}
          onChange={(event) => setFilters({ workMode: event.target.value })}
        >
          {modes.map(({ value, label }) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </Select>
      </div>
      <div className="flex-1 sm:ml-auto sm:w-48 sm:flex-none">
        <Select
          label="Order"
          hideLabel
          value={searchParams.get('sortBy') ?? ''}
          onChange={(event) => setFilters({ sortBy: event.target.value })}
        >
          <option value="">Newest first</option>
          <option value="DEADLINE">Closing soon</option>
        </Select>
      </div>
    </div>
  );
}
