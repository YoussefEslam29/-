import { describe, expect, it } from 'vitest';
import { priceSummary, searchProducts, text, visibleCategories, visibleProducts } from './rules';
import type { Category, Product } from './types';

const product = (over: Partial<Product>): Product => ({
  id: 'p', categoryId: 'c', name: { ar: 'بسلة وجزر', en: 'Peas and carrots' }, images: [],
  variants: [], noticeDays: 0, soldOut: false, hidden: false, ...over,
});
const category = (id: string, over: Partial<Category> = {}): Category => ({
  id, name: { ar: id }, order: 0, hidden: false, ...over,
});
const size = (pricePiastres: number | null, id = 'a') => ({ id, label: { ar: id }, pricePiastres });

describe('text', () => {
  it('falls back to Arabic when English is missing', () => {
    expect(text({ ar: 'حلويات' }, 'en')).toBe('حلويات');
    expect(text({ ar: 'حلويات', en: 'Sweets' }, 'en')).toBe('Sweets');
  });
});

describe('visibility', () => {
  it('drops hidden products', () => {
    expect(visibleProducts([product({ hidden: true })])).toEqual([]);
  });

  it('keeps only categories that are shown and not empty, in order', () => {
    const categories = [
      category('late', { order: 2 }), category('early', { order: 1 }),
      category('empty'), category('off', { hidden: true }),
    ];
    const products = ['late', 'early', 'off'].map((id) => product({ id, categoryId: id }));
    expect(visibleCategories(categories, products).map((c) => c.id)).toEqual(['early', 'late']);
  });
});

describe('priceSummary', () => {
  it('asks when no size has a price', () => {
    expect(priceSummary(product({ variants: [size(null)] }))).toEqual({ kind: 'ask' });
    expect(priceSummary(product({ variants: [] }))).toEqual({ kind: 'ask' });
  });

  it('is exact when every size costs the same', () => {
    expect(priceSummary(product({ variants: [size(500), size(500, 'b')] })))
      .toEqual({ kind: 'exact', piastres: 500 });
  });

  it('starts from the lowest price when sizes differ or some are unpriced', () => {
    expect(priceSummary(product({ variants: [size(900), size(500, 'b')] })))
      .toEqual({ kind: 'from', piastres: 500 });
    expect(priceSummary(product({ variants: [size(900), size(null, 'b')] })))
      .toEqual({ kind: 'from', piastres: 900 });
  });
});

describe('searchProducts', () => {
  const peas = product({});
  const choc = product({ id: 'x', name: { ar: 'شوكولاتة بالأسامي' } });

  it('ignores Arabic spelling differences', () => {
    expect(searchProducts([peas, choc], 'بسله')).toEqual([peas]);
    expect(searchProducts([peas, choc], 'شُوكولاته بالاسامي')).toEqual([choc]);
  });

  it('searches the English name too', () => {
    expect(searchProducts([peas, choc], 'CARROT')).toEqual([peas]);
  });

  it('returns everything for an empty search', () => {
    expect(searchProducts([peas, choc], '  ')).toEqual([peas, choc]);
  });
});
