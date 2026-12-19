import { expect, test } from 'vitest';
import type { Catalog, Product } from '@/features/catalog/types';
import type { Deal } from '@/features/deals/types';
import { defaultSettings, type Settings } from '@/features/settings/rules';
import { categoryValues, offerValues, productValues, reviewValues, settingsValues, toggleGroups } from './lists';
import { categoryInput, check, offerInput, productInput, reviewInput, settingsInput } from './schemas';

const without = (value: object, ...names: string[]) => Object.fromEntries(Object.entries(value).filter(([name]) => !names.includes(name)));
const photo = '/photos/peas.jpg';
const peas: Product = {
  id: 'peas', categoryId: 'ready', name: { ar: 'بسلة', en: 'Peas' }, description: { ar: 'خضرا' }, images: [photo],
  variants: [
    { id: 'kilo', label: { ar: 'كيلو', en: '1 kg' }, pricePiastres: 14050 },
    { id: 'half', label: { ar: 'نص كيلو' }, pricePiastres: null },
  ],
  noticeDays: 2, soldOut: true, hidden: false, todayOn: '2026-12-19',
};
const catalog: Catalog = {
  categories: [
    { id: 'sweets', name: { ar: 'حلويات' }, order: 2, hidden: false },
    { id: 'ready', name: { ar: 'جاهز', en: 'Ready' }, order: 1, hidden: false },
    { id: 'empty', name: { ar: 'فاضي' }, order: 3, hidden: false },
  ],
  products: [
    { ...peas, id: 'cake', categoryId: 'sweets', name: { ar: 'كيكة' }, soldOut: false },
    peas,
    { ...peas, id: 'old', hidden: true },
  ],
};

test('her lists follow the order of the categories and leave out hidden dishes and empty categories', () => {
  const groups = toggleGroups(catalog, 'en', ({ soldOut }) => soldOut);
  expect(groups).toEqual([
    { id: 'ready', name: 'Ready', items: [{ id: 'peas', name: 'Peas', image: photo, on: true }] },
    { id: 'sweets', name: 'حلويات', items: [{ id: 'cake', name: 'كيكة', image: photo, on: false }] },
  ]);
});

test('opening a product and saving it unchanged changes nothing', () => {
  expect(check(productInput, productValues(peas))).toEqual({ ok: true, value: without(peas, 'id', 'soldOut', 'todayOn') });
});

test('a new product starts with one empty size, in the category it was opened from', () => {
  const values = productValues();
  expect(values.variants).toHaveLength(1);
  expect(values.variants[0]).toMatchObject({ label: '', price: '' });
  expect(values.categoryId).toBe('');
});

test('a product saved without sizes still offers an empty one to fill in', () => {
  expect(productValues({ ...peas, variants: [] }).variants).toHaveLength(1);
});

test('categories, offers, reviews and settings survive an unchanged save', () => {
  const category = { id: 'ready', name: { ar: 'جاهز', en: 'Ready' }, description: { ar: 'للتسوية' }, image: photo, order: 1, hidden: true };
  expect(check(categoryInput, categoryValues(category))).toMatchObject({ ok: true, value: { name: category.name, description: category.description, image: photo, hidden: true } });

  const offer: Deal = {
    id: 'five', name: { ar: 'خمس أكياس' }, pricePiastres: 18000, oldPricePiastres: 20000, contents: { ar: '٥ أكياس', en: '5 bags' },
    image: photo, poster: photo, firstDay: '2026-12-01', lastDay: '2026-12-31', hidden: false,
  };
  expect(check(offerInput, offerValues(offer))).toEqual({ ok: true, value: without(offer, 'id') });

  const review = { id: 'a', name: 'منى', text: 'تحفة', image: photo, agreed: true, published: true };
  expect(check(reviewInput, reviewValues(review))).toEqual({ ok: true, value: without(review, 'id') });

  const settings: Settings = { ...defaultSettings, instapay: false, story: { ar: 'حكايتنا', en: 'Our story' } };
  expect(check(settingsInput, settingsValues(settings))).toEqual({ ok: true, value: settings });
});
