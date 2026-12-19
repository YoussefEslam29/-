import { describe, expect, it } from 'vitest';
import { toCategory, toDeal, toProduct } from './mappers';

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

  it('passes on the day it was cooked and its video, when it has them', () => {
    const stored = { _id: 'peas', categoryId: 'ready', name: { ar: 'بسلة' }, todayOn: '2026-12-19', video: 'https://x/a.mp4' };
    expect(toProduct(stored)).toMatchObject({ todayOn: '2026-12-19', video: 'https://x/a.mp4' });
    expect(toProduct({ ...stored, todayOn: null, video: null })).not.toHaveProperty('todayOn');
  });

  it('turns a stored offer into a deal, leaving out what is missing', () => {
    expect(toDeal({ _id: 'x', name: { ar: 'عرض' }, pricePiastres: 100, oldPricePiastres: null, contents: null, lastDay: '2026-12-31' }))
      .toEqual({ id: 'x', name: { ar: 'عرض' }, pricePiastres: 100, lastDay: '2026-12-31', hidden: false });
  });
});
