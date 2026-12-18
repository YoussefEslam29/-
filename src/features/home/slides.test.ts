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
    expect(homeSlides([], soldOut, '2026-12-18')).toEqual({ deals: [], dishes: [] });
  });
});
