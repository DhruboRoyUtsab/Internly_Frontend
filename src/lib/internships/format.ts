import type { WorkMode } from './types';

export const workModeNames: Record<WorkMode, string> = {
  ONSITE: 'On-site',
  HYBRID: 'Hybrid',
  REMOTE: 'Remote',
};

/** The second half of "Novatech Ltd · Dhaka". */
export function placeOf({ location, workMode }: { location: string | null; workMode: WorkMode }) {
  return location || workModeNames[workMode];
}

export function isClosed(deadline: string, now = Date.now()): boolean {
  return new Date(deadline).getTime() < now;
}

const day = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Dhaka' });

export function closesToday(deadline: string, now = Date.now()): boolean {
  return day.format(new Date(deadline)) === day.format(now);
}
