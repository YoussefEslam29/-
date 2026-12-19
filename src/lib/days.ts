// Days are text like 2026-12-31, always Cairo's. Noon UTC is the same date in Cairo, summer and winter.
import type { Locale } from '@/features/catalog/types';

const noon = (day: string) => new Date(`${day}T12:00:00Z`);

/** «الخميس 17/12», the way she writes it. */
export function dayLabel(day: string, locale: Locale): string {
  const [, month, date] = day.split('-').map(Number);
  const name = new Intl.DateTimeFormat(locale, { weekday: 'long', timeZone: 'UTC' }).format(noon(day));
  return `${name} ${date}/${month}`;
}

export function addDays(day: string, count: number): string {
  const date = noon(day);
  date.setUTCDate(date.getUTCDate() + count);
  return date.toISOString().slice(0, 10);
}
