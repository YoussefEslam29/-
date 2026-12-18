import { deals } from './data';
import type { Deal } from './types';

// Only for the browser tests, which need a deal that never ends. Set by playwright.config.ts.
const testDeals: Deal[] = [
  {
    id: 'test-deal', name: { ar: 'عرض التجربة', en: 'Test deal' }, pricePiastres: 10000, oldPricePiastres: 12000,
    contents: { ar: '3 أكياس، الكيس نص كيلو', en: '3 bags, 500 g each' },
    image: '/photos/peas.jpg', poster: '/photos/deals/five-bags-poster.jpg', lastDay: '2099-12-31',
  },
  {
    id: 'old-deal', name: { ar: 'عرض قديم', en: 'Old deal' }, pricePiastres: 10000,
    contents: { ar: 'كيس', en: 'One bag' }, image: '/photos/peas.jpg', lastDay: '2020-01-01',
  },
];

/** Every deal, running or not. The dashboard phase swaps this for the database. */
export function loadDeals(): Deal[] {
  return process.env.DEALS_SOURCE === 'test' ? testDeals : deals;
}
