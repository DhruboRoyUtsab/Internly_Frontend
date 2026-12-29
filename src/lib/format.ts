// A fixed time zone, so the server and every browser print the same day.
const longDate = new Intl.DateTimeFormat('en-GB', { dateStyle: 'long', timeZone: 'Asia/Dhaka' });

/** "18 November 2026" */
export function formatDate(iso: string): string {
  return longDate.format(new Date(iso));
}
