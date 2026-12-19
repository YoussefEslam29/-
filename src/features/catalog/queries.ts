import { cacheLife, cacheTag } from 'next/cache';
import { visibleCatalog } from './rules';
import { loadCatalog } from './source';
import type { Catalog } from './types';

export async function getCatalog(): Promise<Catalog> {
  'use cache';
  cacheLife('hours');
  cacheTag('catalog');

  return visibleCatalog(await loadCatalog());
}
