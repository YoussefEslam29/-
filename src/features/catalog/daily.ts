import type { Product } from './types';

/** The date in Cairo, as 2026-12-18. */
export function cairoDay(now: Date): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Cairo' }).format(now);
}

// A small, well-known hash (FNV-1a). It only has to mix well, not be secret.
function hash(value: string): number {
  let result = 2166136261;
  for (let i = 0; i < value.length; i++) result = Math.imul(result ^ value.charCodeAt(i), 16777619);
  return result >>> 0;
}

/** The same order for the same seed, whatever order the list arrives in. */
export function shuffled(products: Product[], seed: string): Product[] {
  return products
    .map((product) => ({ product, key: hash(`${product.id}:${seed}`) }))
    .sort((a, b) => a.key - b.key || (a.product.id < b.product.id ? -1 : 1))
    .map(({ product }) => product);
}

/** Up to `count` dishes for the day. Sold-out ones are skipped, and the first `count / 2` have a photo if they can. */
export function dailyPicks(products: Product[], seed: string, count = 4): Product[] {
  const mixed = shuffled(products.filter((product) => !product.soldOut), seed);
  const withPhoto = mixed.filter((product) => product.images.length > 0).slice(0, Math.ceil(count / 2));
  return [...withPhoto, ...mixed.filter((product) => !withPhoto.includes(product))].slice(0, count);
}
