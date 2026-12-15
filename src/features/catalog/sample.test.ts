import { describe, expect, it } from 'vitest';
import { priceSummary, searchProducts } from './rules';
import { sampleCatalog } from './sample';

const { categories, products } = sampleCatalog;
const unique = (ids: string[]) => new Set(ids).size === ids.length;

describe('the built-in menu', () => {
  it('has no repeated ids, because they are the addresses of shared links', () => {
    expect(unique(products.map((product) => product.id))).toBe(true);
    expect(unique(categories.map((category) => category.id))).toBe(true);
    for (const product of products) expect(unique(product.variants.map((variant) => variant.id)), product.id).toBe(true);
  });

  it('puts every product in a real category, with its neighbours', () => {
    const order = products.map((product) => product.categoryId);
    const known = categories.map((category) => category.id);
    for (const id of order) expect(known).toContain(id);
    expect(unique(order.filter((id, index) => id !== order[index - 1]))).toBe(true);
  });

  it('keeps prices as whole piastres', () => {
    for (const { pricePiastres } of products.flatMap((product) => product.variants)) {
      if (pricePiastres !== null) expect(Number.isInteger(pricePiastres) && pricePiastres >= 1000).toBe(true);
    }
  });

  it('uses the prices she gave, and none where she gave none', () => {
    const price = (id: string) => priceSummary(products.find((product) => product.id === id)!);
    expect(price('peas')).toEqual({ kind: 'exact', piastres: 15000 });
    expect(price('bechamel')).toEqual({ kind: 'from', piastres: 16000 });
    expect(price('names-chocolate')).toEqual({ kind: 'ask' });
  });

  it('finds her dishes however they are spelled', () => {
    expect(searchProducts(products, 'ملوخيه').length).toBe(2);
  });
});
