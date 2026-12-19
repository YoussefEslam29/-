import { describe, expect, it } from 'vitest';
import { priceSummary, searchProducts, text, visibleCatalog, visibleCategories, visibleProducts } from './rules';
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

describe('visibleCatalog', () => {
  const categories = [
    category('late', { order: 2 }), category('early', { order: 1 }), category('off', { hidden: true }),
  ];

  it('drops a hidden category together with its dishes', () => {
    const products = [product({ id: 'a', categoryId: 'early' }), product({ id: 'b', categoryId: 'off' })];
    const result = visibleCatalog({ categories, products });
    expect(result.products.map((p) => p.id)).toEqual(['a']);
    expect(result.categories.map((c) => c.id)).toEqual(['early']);
  });

  it('drops a hidden dish and a dish whose category does not exist', () => {
    const products = [
      product({ id: 'a', categoryId: 'early' }), product({ id: 'b', categoryId: 'early', hidden: true }),
      product({ id: 'c', categoryId: 'missing' }),
    ];
    expect(visibleCatalog({ categories, products }).products.map((p) => p.id)).toEqual(['a']);
  });

  it('keeps the other dishes, grouped by category in the order of the categories', () => {
    const products = [product({ id: 'a', categoryId: 'late' }), product({ id: 'b', categoryId: 'early' }), product({ id: 'c', categoryId: 'late' })];
    const result = visibleCatalog({ categories, products });
    expect(result.categories.map((c) => c.id)).toEqual(['early', 'late']);
    expect(result.products.map((p) => p.id)).toEqual(['b', 'a', 'c']);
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
