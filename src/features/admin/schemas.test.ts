import { beforeAll, describe, expect, test } from 'vitest';
import { categoryInput, check, offerInput, productInput, reviewInput, settingsInput } from './schemas';

beforeAll(() => { process.env.CLOUDINARY_CLOUD_NAME = 'demo'; });

const product = { name: 'بسلة', categoryId: 'ready' };

describe('a product', () => {
  test('needs only a name and a category', () => {
    const result = check(productInput, product);
    expect(result).toMatchObject({ ok: true, value: { name: { ar: 'بسلة' }, categoryId: 'ready', images: [], variants: [], noticeDays: 0, hidden: false } });
  });
  test('says which box is empty', () => {
    expect(check(productInput, { name: ' ', categoryId: '' })).toEqual({ ok: false, fields: { name: 'needed', categoryId: 'needed' } });
  });
  test('keeps an English name only when there is one', () => {
    expect(check(productInput, { ...product, nameEn: ' Peas ' })).toMatchObject({ value: { name: { ar: 'بسلة', en: 'Peas' } } });
    const { value } = check(productInput, { ...product, nameEn: ' ' }) as { value: { name: object } };
    expect(value.name).toEqual({ ar: 'بسلة' });
  });
  test('turns typed prices into piastres, drops empty rows and gives new sizes an id', () => {
    const result = check(productInput, {
      ...product,
      variants: [
        { id: 'kilo', label: 'كيلو', labelEn: '1 kg', price: '١٥٠' }, { id: '', label: '', labelEn: '', price: '' },
        { id: '', label: 'نص كيلو', labelEn: '', price: '' },
      ],
    });
    if (!result.ok) throw new Error('refused');
    expect(result.value.variants).toEqual([
      { id: 'kilo', label: { ar: 'كيلو', en: '1 kg' }, pricePiastres: 15000 },
      { id: expect.stringMatching(/^[a-z0-9]{8}$/), label: { ar: 'نص كيلو' }, pricePiastres: null },
    ]);
  });
  test('a price must say what it is for, and must be a number', () => {
    const row = (label: string, price: string) => check(productInput, { ...product, variants: [{ id: '', label, labelEn: '', price }] });
    expect(row('', '50')).toEqual({ ok: false, fields: { 'variants.0.label': 'sizeNeeded' } });
    expect(row('كيلو', 'خمسين')).toEqual({ ok: false, fields: { 'variants.0.price': 'badPrice' } });
  });
  test('two sizes cannot share an id', () => {
    const size = { id: 'kilo', label: 'كيلو', labelEn: '', price: '1' };
    const result = check(productInput, { ...product, variants: [size, size] });
    if (!result.ok) throw new Error('refused');
    expect(new Set(result.value.variants.map(({ id }) => id)).size).toBe(2);
  });
  test('refuses photos and videos from somewhere else', () => {
    expect(check(productInput, { ...product, images: ['https://example.com/x.jpg'] })).toMatchObject({ ok: false });
    expect(check(productInput, { ...product, video: 'https://example.com/x.mp4' })).toEqual({ ok: false, fields: { video: 'badVideo' } });
  });
  test('refuses something that is not a form at all', () => {
    expect(check(productInput, { name: { $ne: null }, categoryId: ['x'] }).ok).toBe(false);
    expect(check(productInput, null).ok).toBe(false);
  });
});

test('a category needs only a name', () => {
  expect(check(categoryInput, { name: 'مشروبات' })).toMatchObject({ ok: true, value: { name: { ar: 'مشروبات' }, hidden: false } });
  expect(check(categoryInput, { name: '' })).toEqual({ ok: false, fields: { name: 'needed' } });
});

describe('an offer', () => {
  const offer = { name: 'عرض', price: '300' };
  test('can be saved before its details are known', () => {
    expect(check(offerInput, offer)).toMatchObject({ ok: true, value: { pricePiastres: 30000 } });
  });
  test('needs a price', () => expect(check(offerInput, { name: 'عرض', price: '' })).toEqual({ ok: false, fields: { price: 'needed' } }));
  test('the old price must be higher', () => {
    expect(check(offerInput, { ...offer, oldPrice: '300' })).toEqual({ ok: false, fields: { oldPrice: 'oldPriceLower' } });
    expect(check(offerInput, { ...offer, oldPrice: '350' })).toMatchObject({ value: { oldPricePiastres: 35000 } });
  });
  test('the last day cannot be before the first', () => {
    expect(check(offerInput, { ...offer, firstDay: '2026-12-20', lastDay: '2026-12-19' })).toEqual({ ok: false, fields: { lastDay: 'lastBeforeFirst' } });
    expect(check(offerInput, { ...offer, lastDay: '2026-02-31' })).toEqual({ ok: false, fields: { lastDay: 'badDay' } });
  });
});

describe('a review', () => {
  test('needs words or a picture', () => {
    expect(check(reviewInput, { name: 'منى', text: '' })).toEqual({ ok: false, fields: { text: 'needed' } });
    expect(check(reviewInput, { name: 'منى', image: '/photos/peas.jpg' })).toMatchObject({ ok: true });
  });
  test('cannot be published until the client agreed', () => {
    const review = { name: 'منى', text: 'حلو', published: true };
    expect(check(reviewInput, review)).toEqual({ ok: false, fields: { agreed: 'agreeFirst' } });
    expect(check(reviewInput, { ...review, agreed: true })).toMatchObject({ ok: true, value: { published: true, agreed: true } });
  });
});

describe('settings', () => {
  const settings = { whatsapp: '0121 058 2937', group: '', cash: true, instapay: true };
  test('the number is saved ready for wa.me', () => {
    expect(check(settingsInput, settings)).toMatchObject({ ok: true, value: { whatsapp: '201210582937', group: '' } });
  });
  test.each(['', '123', 'رقم'])('«%s» is not a number', (whatsapp) =>
    expect(check(settingsInput, { ...settings, whatsapp })).toEqual({ ok: false, fields: { whatsapp: 'badPhone' } }));
  test('the group must be a WhatsApp group', () => {
    expect(check(settingsInput, { ...settings, group: 'https://evil.com' })).toEqual({ ok: false, fields: { group: 'badGroup' } });
    expect(check(settingsInput, { ...settings, group: 'https://chat.whatsapp.com/EhCbfvDdlUUAJnQ5xx6UCa' })).toMatchObject({ ok: true });
  });
  test('one way to pay is always left on', () => {
    expect(check(settingsInput, { ...settings, cash: false, instapay: false })).toEqual({ ok: false, fields: { cash: 'payNeeded' } });
  });
});
