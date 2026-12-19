// Anonymous numbers: how many, on which day. Nothing about who.
import { addDays } from '@/lib/days';

/** `send` is a press on the order button, `order` is one dish in that order. */
export type CountEvent = 'visit' | 'send' | 'occasion' | 'order';
export type Hit = { event: CountEvent; product?: string };
export type DayCount = Hit & { day: string; count: number };

const TOP = 5;

/** Turns what a browser sent into what is stored. Only dishes on the menu count, so nobody can fill the database. */
export function parseHit(body: string, known: Set<string>): Hit[] {
  let sent: { event?: unknown; products?: unknown } | null;
  try {
    sent = JSON.parse(body);
  } catch {
    return [];
  }
  if (sent?.event === 'visit' || sent?.event === 'occasion') return [{ event: sent.event }];
  if (sent?.event !== 'send' || !Array.isArray(sent.products)) return [];
  const dishes = [...new Set<string>(sent.products)].filter((id) => known.has(id));
  return dishes.length > 0 ? [{ event: 'send' }, ...dishes.map((product): Hit => ({ event: 'order', product }))] : [];
}

/** How many orders each dish was in. */
export function orderedDishes(counts: DayCount[]): Record<string, number> {
  const total: Record<string, number> = {};
  for (const { event, product, count } of counts) {
    if (event === 'order' && product) total[product] = (total[product] ?? 0) + count;
  }
  return total;
}

/** Today, the last 7 days and the last 30 days. */
type Spans = [number, number, number];

export function summary(counts: DayCount[], today: string): { visit: Spans; send: Spans; occasion: Spans; dishes: { id: string; count: number }[] } {
  const since = (days: number) => counts.filter(({ day }) => day >= addDays(today, 1 - days) && day <= today);
  const sum = (event: CountEvent) => [1, 7, 30].map((days) =>
    since(days).reduce((total, item) => total + (item.event === event ? item.count : 0), 0)) as Spans;

  return {
    visit: sum('visit'), send: sum('send'), occasion: sum('occasion'),
    dishes: Object.entries(orderedDishes(since(30))).map(([id, count]) => ({ id, count }))
      .sort((a, b) => b.count - a.count).slice(0, TOP),
  };
}
