import type { Catalog, Category, Locale, LocalizedText, Product } from './types';

export type PriceSummary =
  | { kind: 'ask' }
  | { kind: 'exact'; piastres: number }
  | { kind: 'from'; piastres: number };

export function text(value: LocalizedText, locale: Locale): string {
  return (locale === 'en' && value.en) || value.ar;
}

export function visibleProducts(products: Product[]): Product[] {
  return products.filter((product) => !product.hidden);
}

export function visibleCategories(categories: Category[], products: Product[]): Category[] {
  const used = new Set(visibleProducts(products).map((product) => product.categoryId));
  return categories
    .filter((category) => !category.hidden && used.has(category.id))
    .sort((a, b) => a.order - b.order);
}

/** What clients may see. A dish of a hidden category is hidden too. */
export function visibleCatalog({ categories, products }: Catalog): Catalog {
  const visible = visibleProducts(products);
  const shown = visibleCategories(categories, visible);
  return { categories: shown, products: groupedByCategory(visible, shown) };
}

/** In the order of the categories. A dish whose category is not in the list is left out. */
export function groupedByCategory(products: Product[], categories: Category[]): Product[] {
  return categories.flatMap(({ id }) => products.filter((product) => product.categoryId === id));
}

export function priceSummary(product: Product): PriceSummary {
  const prices = product.variants
    .map((variant) => variant.pricePiastres)
    .filter((price): price is number => price !== null);
  if (prices.length === 0) return { kind: 'ask' };

  const lowest = Math.min(...prices);
  const same = prices.length === product.variants.length && prices.every((price) => price === lowest);
  return { kind: same ? 'exact' : 'from', piastres: lowest };
}

export function normalize(value: string): string {
  return value
    .replace(/[ً-ْٰـ]/g, '')
    .replace(/[أإآ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .toLowerCase()
    .trim();
}

export function searchProducts(products: Product[], query: string): Product[] {
  const wanted = normalize(query);
  if (!wanted) return products;
  return products.filter((product) =>
    [product.name.ar, product.name.en ?? ''].some((name) => normalize(name).includes(wanted)),
  );
}
