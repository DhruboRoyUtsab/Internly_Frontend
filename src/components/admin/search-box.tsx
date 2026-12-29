'use client';

import { useEffect, useRef, useState } from 'react';
import { Search } from 'lucide-react';
import { Input } from '@/components/ui/field';
import { useQueryFilters } from '@/hooks/use-query-filters';

/** Searches while typing, through `?q=` in the URL. */
export function SearchBox({ placeholder }: { placeholder: string }) {
  const { searchParams, setFilters } = useQueryFilters();
  const inUrl = searchParams.get('q') ?? '';
  const [text, setText] = useState(inUrl);
  const [seen, setSeen] = useState(inUrl);
  const [sent, setSent] = useState(inUrl);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  // Follow the URL when something else changed it, such as "Clear filters" or Back.
  // Our own searches are skipped, or they would undo letters typed in the meantime.
  if (inUrl !== seen) {
    setSeen(inUrl);
    if (inUrl !== sent) setText(inUrl);
  }

  const search = (value: string) => {
    clearTimeout(timer.current);
    setSent(value.trim());
    setFilters({ q: value.trim() });
  };

  return (
    <form
      role="search"
      className="min-w-0 flex-1"
      onSubmit={(event) => {
        event.preventDefault();
        search(text);
      }}
    >
      <Input
        type="search"
        label={placeholder}
        hideLabel
        icon={Search}
        placeholder={placeholder}
        maxLength={100}
        value={text}
        onChange={(event) => {
          const { value } = event.target;
          setText(value);
          clearTimeout(timer.current);
          timer.current = setTimeout(() => search(value), 400);
        }}
      />
    </form>
  );
}
