import type { Deal, ReadyDeal } from './types';

/** A deal without its contents, photo or last day waits, so a client never sees half an offer. */
export function isReady(deal: Deal): deal is ReadyDeal {
  return Boolean(deal.contents && deal.image && deal.lastDay);
}

/** Days are text like 2026-12-31, so comparing the text compares the dates. */
export function isRunning(deal: ReadyDeal, today: string): boolean {
  return !deal.hidden && (!deal.firstDay || deal.firstDay <= today) && today <= deal.lastDay;
}

export function runningDeals(deals: Deal[], today: string): ReadyDeal[] {
  return deals.filter(isReady).filter((deal) => isRunning(deal, today));
}

export type DealState = 'hidden' | 'waiting' | 'soon' | 'running' | 'ended';

/** For the dashboard: what an offer is doing today. */
export function dealState(deal: Deal, today: string): DealState {
  if (deal.hidden) return 'hidden';
  if (!isReady(deal)) return 'waiting';
  if (today > deal.lastDay) return 'ended';
  return isRunning(deal, today) ? 'running' : 'soon';
}
