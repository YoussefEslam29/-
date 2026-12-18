import { cacheLife } from 'next/cache';
import { cairoDay } from './daily';

/** Today in Cairo. Pages that use it refresh themselves, so a new day shows soon after midnight, within the hour at most. */
export async function getToday(): Promise<string> {
  'use cache';
  cacheLife({ stale: 300, revalidate: 600, expire: 3600 });
  return cairoDay(new Date());
}
