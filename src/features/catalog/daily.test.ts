import { describe, expect, it } from 'vitest';
import { cairoDay, dailyPicks, shuffled } from './daily';
import type { Product } from './types';

const dish = (id: string, more: Partial<Product> = {}): Product => ({
  id, categoryId: 'ready', name: { ar: id }, images: [], variants: [], noticeDays: 0, soldOut: false, hidden: false, ...more,
});
const ids = (products: Product[]) => products.map((product) => product.id);
const dishes = Array.from({ length: 12 }, (_, i) => dish(`d${i}`, i < 5 ? { images: [`/d${i}.jpg`] } : {}));

describe('cairoDay', () => {
  it('changes at midnight in Cairo, not in London', () => {
    expect(cairoDay(new Date('2026-12-18T21:59:00Z'))).toBe('2026-12-18');
    expect(cairoDay(new Date('2026-12-18T22:00:00Z'))).toBe('2026-12-19');
    expect(cairoDay(new Date('2026-07-01T21:00:00Z'))).toBe('2026-07-02'); // summer time
  });
});

describe('dailyPicks', () => {
  it('gives everyone the same four on the same day, in any list order', () => {
    const picks = ids(dailyPicks(dishes, '2026-12-18:ready'));
    expect(picks).toHaveLength(4);
    expect(new Set(picks).size).toBe(4);
    expect(ids(dailyPicks([...dishes].reverse(), '2026-12-18:ready'))).toEqual(picks);
  });

  it('changes over a week, and every dish gets its turn within two months', () => {
    const days = Array.from({ length: 60 }, (_, i) => ids(dailyPicks(dishes, `day-${i}:ready`)));
    expect(new Set(days.slice(0, 7).map(String)).size).toBeGreaterThan(3);
    expect(new Set(days.flat()).size).toBe(dishes.length);
  });

  it('starts with two photos when the category has them', () => {
    for (let i = 0; i < 30; i++) {
      const picks = dailyPicks(dishes, `day-${i}`);
      expect(picks.slice(0, 2).every((product) => product.images.length > 0)).toBe(true);
    }
  });

  it('skips sold-out dishes and shows what is left', () => {
    const few = [dish('a'), dish('b', { soldOut: true }), dish('c')];
    expect(ids(dailyPicks(few, 'x')).sort()).toEqual(['a', 'c']);
  });
});

describe('shuffled', () => {
  it('keeps every dish once', () => {
    expect(ids(shuffled(dishes, 'x')).sort()).toEqual(ids(dishes).sort());
  });
});
