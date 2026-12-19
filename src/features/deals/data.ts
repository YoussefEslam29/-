import type { Deal } from './types';

// From her posters. `npm run seed` copies these to MongoDB, and from then on they are edited in the dashboard.
// A deal shows only when it has `contents`, `image` and `lastDay`.
// What each one is waiting for is written above it. Do not guess the answers: ask her.
export const deals: Deal[] = [
  // Waiting for: how heavy one bag is (goes in `contents`), the last day, and a yes that the photo shows قلقاس, or a photo of the five bags.
  {
    id: 'five-bags',
    name: { ar: 'عرض الـ5: خمس أكياس خضار', en: 'Five bags of vegetables' },
    pricePiastres: 18000,
    image: '/photos/taro.jpg',
    poster: '/photos/deals/five-bags-poster.jpg',
  },
  // Waiting for: one photo of the bars without writing on it, the last day, and a yes that 350 was the real price before.
  {
    id: 'ten-chocolates',
    name: { ar: '10 قطع شوكولاتة', en: '10 chocolate bars' },
    pricePiastres: 30000,
    contents: { ar: '10 قطع، سادة أو بالكريسبي المقرمش', en: '10 pieces, plain or crispy' },
    poster: '/photos/deals/ten-chocolates-poster.jpg',
  },
];
