import { describe, expect, test } from 'vitest';
import { parsePounds, phoneDisplay, phoneKey, waNumber, westernDigits } from './input';

test('Arabic digits become Western ones', () => {
  expect(westernDigits('٠١٢٣٤٥٦٧٨٩')).toBe('0123456789');
  expect(westernDigits('۰۱۲۳۴۵۶۷۸۹')).toBe('0123456789');
});

describe('phoneKey', () => {
  test.each([
    '01210582937', '0121 058 2937', '٠١٢١٠٥٨٢٩٣٧', '+20 12 10582937', '00201210582937', '201210582937', '1210582937',
  ])('%s is the same account', (typed) => expect(phoneKey(typed)).toBe('01210582937'));

  test('a foreign number keeps its country code', () => expect(phoneKey('+966 50 123 4567')).toBe('966501234567'));
  test('text without digits is empty', () => expect(phoneKey('منى')).toBe(''));
});

test('a number for a wa.me link has its country code', () => {
  expect(waNumber('0121 058 2937')).toBe('201210582937');
  expect(waNumber('+20 12 10582937')).toBe('201210582937');
  expect(waNumber('+966 50 123 4567')).toBe('966501234567');
});

test('a number is shown the way people read it', () => {
  expect(phoneDisplay('201210582937')).toBe('+20 12 10582937');
  expect(phoneDisplay('966501234567')).toBe('+966501234567');
});

describe('parsePounds', () => {
  test.each([['140', 14000], ['140.5', 14050], ['١٤٠', 14000], ['١٤٠٫٥', 14050], [' 75 ', 7500], ['1,200', 120000], ['١٬٢٠٠', 120000], ['140 ج', 14000], ['140 ج.م', 14000]])(
    '%s', (typed, piastres) => expect(parsePounds(typed)).toBe(piastres));
  test('empty means the price is on WhatsApp', () => expect(parsePounds('  ')).toBeNull());
  test.each(['مية', '-5', '0', '12.345', '1e5', '5000000'])('%s is not a price', (typed) => expect(parsePounds(typed)).toBeUndefined());
});
