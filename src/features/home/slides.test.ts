import { describe, expect, it } from 'vitest';
import { sampleCatalog } from '@/features/catalog/sample';
import type { Deal } from '@/features/deals/types';
import { homeSlides, MAX_SLIDES } from './slides';

const deal = (id: string, lastDay: string): Deal => ({
  id, name: { ar: id }, pricePiastres: 10000, contents: { ar: 'كيس' }, image: '/x.jpg', lastDay,
});

describe('homeSlides', () => {
  it('puts running deals first and fills the rest with photographed dishes', () => {
    const { deals, dishes } = homeSlides([deal('old', '2026-12-01'), deal('on', '2026-12-31')], sampleCatalog.products, '2026-12-18');
    expect(deals.map(({ id }) => id)).toEqual(['on']);
    expect(dishes).toHaveLength(MAX_SLIDES - 1);
    expect(dishes.every((product) => product.images.length > 0)).toBe(true);
  });

  it('leaves out sold-out dishes', () => {
    const soldOut = sampleCatalog.products.map((product) => ({ ...product, soldOut: true }));
    expect(homeSlides([], soldOut, '2026-12-18')).toEqual({ deals: [], dishes: [], popular: new Set() });
  });

  it('puts the most ordered dishes with a photo before the others, and marks only them', () => {
    const [plain, photographed] = [sampleCatalog.products.find(({ images }) => images.length === 0)!, sampleCatalog.products.filter(({ images }) => images.length > 0)];
    const orders = { [plain.id]: 40, [photographed[3].id]: 5, [photographed[1].id]: 9, [photographed[0].id]: 2 };
    const { dishes, popular } = homeSlides([], sampleCatalog.products, '2026-12-18', orders);
    expect(dishes.slice(0, 2).map(({ id }) => id)).toEqual([photographed[1].id, photographed[3].id]);
    expect([...popular]).toEqual([photographed[1].id, photographed[3].id]);
    expect(new Set(dishes).size).toBe(dishes.length);
  });
});
