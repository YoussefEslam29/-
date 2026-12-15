import { cacheLife, cacheTag } from 'next/cache';
import { visibleCategories, visibleProducts } from './rules';
import { loadCatalog } from './source';
import type { Catalog } from './types';

export async function getCatalog(): Promise<Catalog> {
  'use cache';
  cacheLife('hours');
  cacheTag('catalog');

  const all = await loadCatalog();
  const products = visibleProducts(all.products);
  return { categories: visibleCategories(all.categories, products), products };
}
