// A fixed time zone, so the server and every browser print the same day.
const timeZone = 'Asia/Dhaka';
const longDate = new Intl.DateTimeFormat('en-GB', { dateStyle: 'long', timeZone });
const shortDate = new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeZone });
const time = new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit', timeZone });

/** "18 November 2026" */
export function formatDate(iso: string): string {
  return longDate.format(new Date(iso));
}

/** "18 Nov 2026" */
export function formatShortDate(iso: string): string {
  return shortDate.format(new Date(iso));
}

/** "18 Nov 2026, 9:40 AM" */
export function formatDateTime(iso: string): string {
  // Some versions put a narrow no-break space before "AM", others a normal one.
  return `${formatShortDate(iso)}, ${time.format(new Date(iso)).replace(/\s/g, ' ')}`;
}

const monthFormats = (['short', 'long'] as const).map(
  (month) =>
    new Intl.DateTimeFormat('en-US', {
      month,
      timeZone: 'UTC',
      ...(month === 'long' && { year: 'numeric' }),
    }),
);

/** "2026-11" as a chart needs it: `label` "Nov", `name` "November 2026". */
export function formatMonth(month: string): { label: string; name: string } {
  const date = new Date(`${month}-01T00:00:00Z`);
  const [label, name] = monthFormats.map((format) => format.format(date));
  return { label, name };
}

/** "340 KB" or "1.2 MB" */
export function formatBytes(bytes: number): string {
  const kilobytes = bytes / 1024;
  if (kilobytes < 1) return `${bytes} bytes`;
  if (Math.round(kilobytes) < 1024) return `${Math.round(kilobytes)} KB`;
  return `${(kilobytes / 1024).toFixed(1)} MB`;
}
