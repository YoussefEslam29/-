import { shuffled } from '@/features/catalog/daily';
import type { Product } from '@/features/catalog/types';
import { runningDeals } from '@/features/deals/rules';
import type { Deal, ReadyDeal } from '@/features/deals/types';

export const MAX_SLIDES = 8;

/** Running deals first, then dishes with a real photo, mixed anew each day. */
export function homeSlides(deals: Deal[], products: Product[], day: string): { deals: ReadyDeal[]; dishes: Product[] } {
  const running = runningDeals(deals, day).slice(0, MAX_SLIDES);
  const photographed = products.filter((product) => product.images.length > 0 && !product.soldOut);
  return { deals: running, dishes: shuffled(photographed, `${day}:slides`).slice(0, MAX_SLIDES - running.length) };
}
