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

/** How many times each dish was ordered lately. */
export type Orders = Record<string, number>;
const FEWEST_ORDERS = 3;

/** Most ordered first. A dish with fewer than 3 orders is not called popular. */
export function popular(products: Product[], orders: Orders): Product[] {
  const count = ({ id }: Product) => orders[id] ?? 0;
  return products.filter((product) => !product.soldOut && count(product) >= FEWEST_ORDERS).sort((a, b) => count(b) - count(a));
}

/** Up to `count` dishes for the day: the most ordered, then random ones. Sold-out dishes are skipped, and photos come first if there are any. */
export function dailyPicks(products: Product[], seed: string, count = 4, orders: Orders = {}): Product[] {
  const top = popular(products, orders).slice(0, count);
  const places = count - top.length;
  const mixed = shuffled(products.filter((product) => !product.soldOut && !top.includes(product)), seed);
  const withPhoto = mixed.filter((product) => product.images.length > 0).slice(0, Math.ceil(places / 2));
  return [...top, ...withPhoto, ...mixed.filter((product) => !withPhoto.includes(product))].slice(0, count);
}

/** What she cooked today. The day is stored with the dish, so it ends by itself at midnight. */
export function todaysDishes(products: Product[], day: string): Product[] {
  return products.filter((product) => product.todayOn === day && !product.soldOut);
}
