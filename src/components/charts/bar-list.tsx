/** One labelled horizontal bar per category. Plain HTML, so it needs no chart library. */
export function BarList({ data }: { data: { label: string; value: number }[] }) {
  const largest = Math.max(1, ...data.map((item) => item.value));
  return (
    <ul className="flex flex-col gap-3">
      {data.map(({ label, value }) => (
        <li key={label} className="grid grid-cols-[7rem_minmax(0,1fr)] items-center gap-3">
          <span className="text-body-s text-ink-2">{label}</span>
          <span className="flex items-center gap-2">
            {value > 0 && (
              <span
                aria-hidden
                className="h-4 rounded-r-sm bg-chart-1"
                // Leaves room for the number after the longest bar.
                style={{ width: `${(value / largest) * 85}%` }}
              />
            )}
            <span className="text-note-s font-semibold">{value}</span>
          </span>
        </li>
      ))}
    </ul>
  );
}
