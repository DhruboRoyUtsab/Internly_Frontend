import { useEffect, useRef, useState } from 'react';
import { useQueryFilters } from './use-query-filters';

const DELAY = 400;

/**
 * Text boxes that search while typing, each through its own URL parameter. They search
 * together, so one box cannot overwrite what was just typed in another.
 */
export function useSearchFields<K extends string>(keys: readonly K[]) {
  const { searchParams, setFilters, isPending } = useQueryFilters();
  const read = () =>
    Object.fromEntries(keys.map((key) => [key, searchParams.get(key) ?? ''])) as Record<K, string>;
  const inUrl = JSON.stringify(read());

  const [values, setValues] = useState(read);
  const [seen, setSeen] = useState(inUrl);
  const [sent, setSent] = useState(inUrl);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  // Follow the URL when something else changed it, such as "Clear filters" or Back.
  // Our own searches are skipped, or they would undo letters typed in the meantime.
  if (inUrl !== seen) {
    setSeen(inUrl);
    if (inUrl !== sent) setValues(read());
  }

  const search = (next: Record<K, string> = values) => {
    clearTimeout(timer.current);
    const trimmed = Object.fromEntries(keys.map((key) => [key, next[key].trim()])) as Record<
      K,
      string
    >;
    setSent(JSON.stringify(trimmed));
    setFilters(trimmed);
  };

  const change = (key: K, value: string) => {
    const next = { ...values, [key]: value };
    setValues(next);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => search(next), DELAY);
  };

  return { values, change, search, isPending };
}
