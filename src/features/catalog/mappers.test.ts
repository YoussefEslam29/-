import { describe, expect, it } from 'vitest';
import { toCategory, toProduct } from './mappers';

describe('mappers', () => {
  it('turns a stored category into a plain object', () => {
    expect(toCategory({ _id: 'ready', name: { ar: 'جاهز', en: null }, order: 2 }))
      .toEqual({ id: 'ready', name: { ar: 'جاهز' }, order: 2, hidden: false });
  });

  it('fills the defaults of a stored product', () => {
    const stored = {
      _id: 'peas', categoryId: 'ready', name: { ar: 'بسلة' },
      variants: [{ id: 'bag', label: { ar: 'كيس' } }],
    };
    expect(toProduct(stored)).toEqual({
      id: 'peas', categoryId: 'ready', name: { ar: 'بسلة' }, images: [],
      variants: [{ id: 'bag', label: { ar: 'كيس' }, pricePiastres: null }],
      noticeDays: 0, soldOut: false, hidden: false,
    });
  });
});
