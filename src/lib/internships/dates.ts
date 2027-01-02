// A deadline is a day in Bangladesh; applications stay open until that day ends.

const day = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Dhaka' });

/** "2026-12-20", as a date field wants it. */
export function toDateField(iso: string | number): string {
  return day.format(new Date(iso));
}

export function toDeadline(date: string): string {
  return `${date}T23:59:59+06:00`;
}

/** Refuses dates that do not exist, such as 31 February. */
export function isCalendarDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
}

export function todayInDhaka(): string {
  return toDateField(Date.now());
}
