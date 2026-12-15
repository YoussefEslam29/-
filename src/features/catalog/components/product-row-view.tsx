import { useLocale } from 'next-intl';
import { Photo } from '@/components/site/photo';
import { priceSummary, text } from '../rules';
import type { Locale, Product } from '../types';
import { PriceLabel } from './price-label';
import { ProductTag } from './product-tag';

export function ProductRowView({ product }: { product: Product }) {
  const locale = useLocale() as Locale;
  const name = text(product.name, locale);

  return (
    <div className="flex items-center gap-3 py-3">
      <div className="relative size-22 shrink-0 overflow-hidden rounded-lg">
        <Photo src={product.images[0]} alt={name} sizes="88px" />
      </div>
      <div className="min-w-0">
        <p className="text-base font-bold">{name}</p>
        <p className="text-sm"><PriceLabel summary={priceSummary(product)} /></p>
        <ProductTag product={product} />
      </div>
    </div>
  );
}
