import { useTranslations } from 'next-intl';
import type { Product } from '../types';

export function ProductTag({ product }: { product: Product }) {
  const t = useTranslations('Product');
  if (!product.soldOut && product.noticeDays === 0) return null;

  return (
    <span className="inline-block rounded-full border border-offer px-2.5 py-0.5 text-xs font-bold text-offer">
      {product.soldOut ? t('soldOut') : t('notice', { days: product.noticeDays })}
    </span>
  );
}
