import { popular, shuffled, type Orders } from '@/features/catalog/daily';
import type { Product } from '@/features/catalog/types';
import { runningDeals } from '@/features/deals/rules';
import type { Deal, ReadyDeal } from '@/features/deals/types';

export const MAX_SLIDES = 8;

type HomeSlides = { deals: ReadyDeal[]; dishes: Product[]; /** The ids that earned the tag «الأكتر طلباً». */ popular: Set<string> };

/** Running deals first, then the most ordered dishes, then others mixed anew each day. Every dish here has a real photo. */
export function homeSlides(deals: Deal[], products: Product[], day: string, orders: Orders = {}): HomeSlides {
  const running = runningDeals(deals, day).slice(0, MAX_SLIDES);
  const photographed = products.filter((product) => product.images.length > 0 && !product.soldOut);
  const top = popular(photographed, orders);
  const others = shuffled(photographed.filter((product) => !top.includes(product)), `${day}:slides`);
  return {
    deals: running,
    dishes: [...top, ...others].slice(0, MAX_SLIDES - running.length),
    popular: new Set(top.map(({ id }) => id)),
  };
}
