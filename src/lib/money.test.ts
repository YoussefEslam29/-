import { describe, expect, it } from 'vitest';
import { formatPrice } from './money';

describe('formatPrice', () => {
  it('writes the unit after the number in Arabic', () => {
    expect(formatPrice(12500, 'ar')).toBe('125 ج.م');
  });

  it('writes the unit before the number in English', () => {
    expect(formatPrice(12500, 'en')).toBe('EGP 125');
  });

  it('keeps piastres when there are any and groups thousands', () => {
    expect(formatPrice(125050, 'en')).toBe('EGP 1,250.5');
  });
});
