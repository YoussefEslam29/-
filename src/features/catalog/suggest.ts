import { dailyPicks } from './daily';
import { normalize } from './rules';
import { searchWords } from './search-words';
import type { Catalog, Product } from './types';

/**
 * found: the name matches. close: the spelling was nearly right. related: another word for something she makes, or
 * only part of the text is hers. other: she doesn't make it, so these are ideas. `products` is never empty while the menu has dishes.
 */
export type Suggestion = { kind: 'found' | 'close' | 'related' | 'other'; products: Product[] };

// «الرز» becomes «رز»; a word that is only «ال» stays as it is.
const bare = (word: string) => (word.length >= 4 && word.startsWith('ال') ? word.slice(2) : word);

/** The words of a text, ready to compare. Empty when it holds no letters or numbers. */
export function words(value: string): string[] {
  return normalize(value).split(/[^\p{L}\p{N}]+/u).filter(Boolean).map(bare);
}

/** How many letters must be added, dropped or changed to turn one word into the other. */
export function distance(a: string, b: string): number {
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) {
      next[j] = Math.min(next[j - 1] + 1, row[j] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
    row = next;
  }
  return row[b.length];
}

type Match = (wanted: string, word: string) => boolean;

// One or two letters must start the word, or «رز» would find «متفرزة».
const contains: Match = (wanted, word) => word.startsWith(wanted) || (wanted.length > 2 && word.includes(wanted));
// Short words need more care, or «فول» would find «فلفل».
const sounds: Match = (wanted, word) => distance(wanted, word) <= (wanted.length < 4 ? 0 : wanted.length < 6 ? 1 : 2);

const inText = (query: string[], text: string | undefined, match: Match) =>
  Boolean(text) && query.every((wanted) => words(text!).some((word) => match(wanted, word)));
const inName = (query: string[], item: { name: Product['name'] }, match: Match) =>
  inText(query, item.name.ar, match) || inText(query, item.name.en, match);

export function suggest({ categories, products }: Catalog, text: string, day: string): Suggestion {
  const query = words(text);
  const entry = query.length > 0
    ? searchWords.find((item) => item.words.some((word) => words(word).every((part) => query.includes(part))))
    : undefined;
  const isRelated = (product: Product) => Boolean(entry?.products?.includes(product.id));

  if (query.length > 0) {
    // Only a category with dishes on the menu counts, or «حلويات» would be «found» with nothing in it.
    const inCategory = new Set(
      categories
        .filter((item) => inName(query, item, contains) && products.some((product) => product.categoryId === item.id))
        .map((item) => item.id),
    );
    const named = products.filter((product) => inName(query, product, contains));
    if (named.length > 0 || inCategory.size > 0) {
      // Names that begin with the word come first: «محشي كوسة» before «كوسة متقورة للمحشي».
      const begins = (product: Product) =>
        [product.name.ar, product.name.en ?? ''].some((name) => words(name)[0]?.startsWith(query[0]));
      const rest = products.filter((product) => isRelated(product) || inCategory.has(product.categoryId));
      return { kind: 'found', products: [...new Set([...named.filter(begins), ...named, ...rest])] };
    }

    const related = products.filter(isRelated);
    if (related.length > 0) return { kind: 'related', products: related };

    if (!entry) {
      const close = products.filter((product) => inName(query, product, sounds));
      if (close.length > 0) return { kind: 'close', products: close.slice(0, 6) };
      // «بطاطس محمرة»: not a dish of hers, but one of the words is.
      const partly = products.filter((product) => query.some((word) => word.length > 2 && inName([word], product, contains)));
      if (partly.length > 0) return { kind: 'related', products: partly.slice(0, 6) };
    }
  }

  // Today's picks from the nearest category, else from the whole menu, else the first dishes even if sold out.
  const nearest = products.filter((product) => product.categoryId === entry?.category);
  const picks = [nearest, products].map((list) => dailyPicks(list, `${day}:search`)).find((list) => list.length > 0);
  return { kind: 'other', products: picks ?? products.slice(0, 4) };
}
