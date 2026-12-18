import type { Deal, ReadyDeal } from './types';

/** A deal without its contents, photo or last day waits, so a client never sees half an offer. */
export function isReady(deal: Deal): deal is ReadyDeal {
  return Boolean(deal.contents && deal.image && deal.lastDay);
}

/** `today` and `lastDay` are both 2026-12-31, so comparing the text compares the dates. */
export function isRunning(deal: ReadyDeal, today: string): boolean {
  return today <= deal.lastDay;
}

export function runningDeals(deals: Deal[], today: string): ReadyDeal[] {
  return deals.filter(isReady).filter((deal) => isRunning(deal, today));
}
