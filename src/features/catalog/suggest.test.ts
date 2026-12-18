import { describe, expect, it } from 'vitest';
import { sampleCatalog } from './sample';
import { searchWords } from './search-words';
import { distance, suggest } from './suggest';

const search = (text: string) => {
  const { kind, products } = suggest(sampleCatalog, text, '2026-12-18');
  return { kind, ids: products.map((product) => product.id) };
};

describe('suggest', () => {
  it('finds a dish by part of its name, in both languages', () => {
    expect(search('بشاميل')).toEqual({ kind: 'found', ids: ['bechamel'] });
    expect(search('كوسه').ids).toContain('mahshi-zucchini');
    expect(search('molokhia')).toEqual({ kind: 'found', ids: ['molokhia', 'molokhia-fresh'] });
  });

  it('does not mind the word order or «ال»', () => {
    expect(search('كوسة محشي').ids).toContain('mahshi-zucchini');
    expect(search('البشاميل').ids).toEqual(['bechamel']);
  });

  it('puts dishes that begin with the word first', () => {
    expect(search('محشي').ids[0]).toBe('mahshi-vine-leaves');
    expect(search('رز').ids).toEqual(['rice', 'rice-kofta']);
  });

  it('adds her other dishes of the same kind', () => {
    expect(search('فراخ')).toEqual({ kind: 'found', ids: ['goulash-chicken', 'shish', 'pane', 'strips'] });
  });

  it('finds everything in a category by its name', () => {
    expect(search('محاشي').kind).toBe('found');
    expect(search('محاشي').ids).toContain('mombar');
  });

  it('forgives a wrong letter', () => {
    expect(search('بشامل')).toEqual({ kind: 'close', ids: ['bechamel'] });
    expect(search('نجريسكو')).toEqual({ kind: 'close', ids: ['negresco'] });
    expect(search('molokhiya').ids).toContain('molokhia');
    expect(search('شكولاته').ids).toContain('names-chocolate');
  });

  it('uses the part it knows', () => {
    expect(search('ملوخية بالأرانب')).toEqual({ kind: 'related', ids: ['molokhia', 'molokhia-fresh'] });
  });

  it('knows other words for her dishes', () => {
    expect(search('مكرونه')).toEqual({ kind: 'related', ids: ['bechamel', 'negresco'] });
    expect(search('عيد ميلاد').ids).toContain('names-chocolate');
  });

  it('offers four ideas from the nearest category when she does not make it', () => {
    const { kind, ids } = search('بيتزا');
    expect(kind).toBe('other');
    expect(ids).toHaveLength(4);
    for (const id of ids) expect(sampleCatalog.products.find((product) => product.id === id)?.categoryId).toBe('home');
  });

  it('gives the same answer for «الرز» as for «رز»', () => {
    expect(search('الرز')).toEqual({ kind: 'found', ids: ['rice', 'rice-kofta'] });
    expect(search('الارز').ids).toEqual(['rice', 'rice-kofta']);
  });

  it('still offers dishes when everything in the nearest category is sold out', () => {
    const soldOut = (categoryId: string) => ({
      ...sampleCatalog,
      products: sampleCatalog.products.map((product) =>
        product.categoryId === categoryId ? { ...product, soldOut: true } : product),
    });
    const home = suggest(soldOut('home'), 'بيتزا', '2026-12-18');
    expect(home.kind).toBe('other');
    expect(home.products).toHaveLength(4);
    expect(home.products.some((product) => product.categoryId === 'home')).toBe(false);

    const sweets = suggest(soldOut('chocolate'), 'كيك', '2026-12-18');
    expect(sweets.kind).toBe('other');
    expect(sweets.products).toHaveLength(4);
  });

  it('is never empty when every dish is sold out', () => {
    const allSoldOut = {
      ...sampleCatalog,
      products: sampleCatalog.products.map((product) => ({ ...product, soldOut: true })),
    };
    const { kind, products } = suggest(allSoldOut, 'بيتزا', '2026-12-18');
    expect(kind).toBe('other');
    expect(products).toHaveLength(4);
  });

  it('never ends on an empty list', () => {
    for (const text of ['زززز', '???', 'sushi', '12345', 'ا', '🍕', 'حلويات', 'sweets']) expect(search(text).ids.length, text).toBeGreaterThan(0);
  });
});

describe('distance', () => {
  it('counts letters', () => {
    expect(distance('بشامل', 'بشاميل')).toBe(1);
    expect(distance('abc', 'abc')).toBe(0);
    expect(distance('', 'abc')).toBe(3);
  });
});

describe('the list of other words', () => {
  it('points at dishes and categories that exist', () => {
    for (const { words, products = [], category } of searchWords) {
      for (const id of products) expect(sampleCatalog.products.some((product) => product.id === id), id).toBe(true);
      if (category) expect(sampleCatalog.categories.some((item) => item.id === category), category).toBe(true);
      expect(Boolean(category) || products.length > 0, words[0]).toBe(true);
    }
  });
});
