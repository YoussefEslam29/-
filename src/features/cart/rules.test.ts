import { describe, expect, it } from 'vitest';
import type { Product } from '@/features/catalog/types';
import { addLine, checkCart, countItems, earliestDay, orderProblems, parseCart, parseClient, setQuantity, sumUp, type CartLine } from './rules';

const line = (over: Partial<CartLine> = {}): CartLine => ({
  productId: 'peas', variantId: 'kg', quantity: 1, pricePiastres: 15000, name: { ar: 'بسلة', en: 'Peas' }, label: { ar: 'كيلو' }, ...over,
});
const product = (over: Partial<Product> = {}): Product => ({
  id: 'peas', categoryId: 'ready', name: { ar: 'بسلة', en: 'Peas' }, images: [], noticeDays: 0, soldOut: false, hidden: false,
  variants: [{ id: 'kg', label: { ar: 'كيلو' }, pricePiastres: 15000 }], ...over,
});

describe('addLine', () => {
  it('puts a new dish at the end', () => {
    expect(addLine([line()], line({ productId: 'okra' })).map((item) => item.productId)).toEqual(['peas', 'okra']);
  });

  it('adds to the quantity when the same size is already there, and takes the newer price', () => {
    expect(addLine([line({ quantity: 2 })], line({ quantity: 3, pricePiastres: 16000 }))).toEqual([line({ quantity: 5, pricePiastres: 16000 })]);
  });

  it('keeps two sizes of one dish apart', () => {
    expect(addLine([line()], line({ variantId: 'half' }))).toHaveLength(2);
  });

  it('stops at 99', () => {
    expect(addLine([line({ quantity: 98 })], line({ quantity: 5 }))[0].quantity).toBe(99);
  });
});

describe('setQuantity', () => {
  it('changes only that size', () => {
    const lines = [line(), line({ variantId: 'half' })];
    expect(setQuantity(lines, lines[1], 4).map((item) => item.quantity)).toEqual([1, 4]);
  });

  it('removes the line at zero', () => {
    expect(setQuantity([line()], line(), 0)).toEqual([]);
  });

  it('stops at 99', () => {
    expect(setQuantity([line()], line(), 150)[0].quantity).toBe(99);
  });
});

it('counts pieces, not lines', () => {
  expect(countItems([line({ quantity: 2 }), line({ variantId: 'half', quantity: 3 })])).toBe(5);
});

describe('parseCart', () => {
  it('reads back what was saved', () => {
    expect(parseCart(JSON.stringify([line()]))).toEqual([line()]);
  });

  it.each([null, '', 'not json', '{}', '5'])('starts empty from %j', (raw) => {
    expect(parseCart(raw)).toEqual([]);
  });

  it('drops lines that are broken and keeps the others', () => {
    const broken = [{ productId: 'x' }, null, { ...line(), quantity: -1 }, { ...line(), quantity: 1.5 }, { ...line(), name: 'بسلة' }, { ...line(), pricePiastres: '5' }];
    expect(parseCart(JSON.stringify([...broken, line()]))).toEqual([line()]);
  });
});

describe('parseClient', () => {
  const empty = { name: '', address: '', day: '', note: '' };

  it('reads back what was saved', () => {
    const client = { name: 'منى', address: 'سموحة', day: '2026-12-31', payment: 'instapay', note: 'من غير شطة' };
    expect(parseClient(JSON.stringify(client))).toEqual(client);
  });

  it.each([null, 'not json', 'null', '[]', '{"name":5,"payment":"visa","day":"tomorrow"}'])('starts empty from %j', (raw) => {
    expect(parseClient(raw)).toEqual(empty);
  });
});

describe('checkCart', () => {
  it('is fine when nothing changed', () => {
    expect(checkCart([line()], [product()])[0]).toMatchObject({ state: 'ok', pricePiastres: 15000 });
  });

  it('shows the new price and keeps the old one to compare', () => {
    const changed = product({ variants: [{ id: 'kg', label: { ar: 'كيلو' }, pricePiastres: 17000 }] });
    expect(checkCart([line()], [changed])[0]).toMatchObject({ state: 'changed', pricePiastres: 17000, line: { pricePiastres: 15000 } });
  });

  it('notices a price that was not known before, and one that is not known any more', () => {
    const asked = product({ variants: [{ id: 'kg', label: { ar: 'كيلو' }, pricePiastres: null }] });
    expect(checkCart([line({ pricePiastres: null })], [product()])[0].state).toBe('changed');
    expect(checkCart([line()], [asked])[0]).toMatchObject({ state: 'changed', pricePiastres: null });
  });

  it('marks a dish that ran out', () => {
    expect(checkCart([line()], [product({ soldOut: true })])[0].state).toBe('soldOut');
  });

  it('marks a dish or a size that left the menu', () => {
    expect(checkCart([line()], [])[0].state).toBe('gone');
    expect(checkCart([line({ variantId: 'old' })], [product()])[0].state).toBe('gone');
  });

  it('uses the names on the menu now', () => {
    expect(checkCart([line()], [product({ name: { ar: 'بسلة خضرا' } })])[0].name).toEqual({ ar: 'بسلة خضرا' });
  });
});

describe('sumUp', () => {
  it('multiplies by the quantity and counts the dishes without a price', () => {
    const rows = checkCart(
      [line({ quantity: 2 }), line({ productId: 'okra', pricePiastres: null })],
      [product(), product({ id: 'okra', variants: [{ id: 'kg', label: { ar: 'كيلو' }, pricePiastres: null }] })],
    );
    expect(sumUp(rows)).toEqual({ piastres: 30000, unpriced: 1 });
  });

  it('leaves out what cannot be ordered', () => {
    expect(sumUp(checkCart([line()], [product({ soldOut: true })]))).toEqual({ piastres: 0, unpriced: 0 });
  });
});

describe('earliestDay', () => {
  it('is today when nothing needs notice', () => {
    expect(earliestDay(checkCart([line()], [product()]), '2026-12-30')).toBe('2026-12-30');
  });

  it('follows the dish that needs the longest notice', () => {
    const rows = checkCart([line(), line({ productId: 'duck' })], [product({ noticeDays: 1 }), product({ id: 'duck', noticeDays: 3 })]);
    expect(earliestDay(rows, '2026-12-30')).toBe('2027-01-02');
  });
});

describe('orderProblems', () => {
  const client = { name: 'منى', address: 'سموحة', day: '', payment: 'cash' as const, note: '' };
  const free = { today: '2026-12-30', earliest: '2026-12-30' };
  const notice = { today: '2026-12-30', earliest: '2027-01-01' };

  it('lets a full order through', () => {
    expect(orderProblems(client, free)).toEqual({});
    expect(orderProblems({ ...client, day: '2027-01-01' }, notice)).toEqual({});
  });

  it('asks for the name and the address, and spaces do not count', () => {
    expect(orderProblems({ ...client, name: ' ', address: '' }, free)).toEqual({ name: 'required', address: 'required' });
  });

  it('asks for a day only when a dish needs notice', () => {
    expect(orderProblems(client, notice)).toEqual({ day: 'required' });
  });

  it('refuses a day that is too early, also one saved last week', () => {
    expect(orderProblems({ ...client, day: '2026-12-31' }, notice)).toEqual({ day: 'early' });
    expect(orderProblems({ ...client, day: '2026-12-20' }, free)).toEqual({ day: 'early' });
  });
});
