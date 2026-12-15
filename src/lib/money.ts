import type { Locale } from '@/features/catalog/types';

const digits = new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 });

/** Western digits in both languages. */
export function formatPrice(piastres: number, locale: Locale): string {
  const amount = digits.format(piastres / 100);
  return locale === 'ar' ? `${amount} ج.م` : `EGP ${amount}`;
}
