import { useLocale } from 'next-intl';
import { ViewTransition } from 'react';
import { Photo } from '@/components/site/photo';
import { AddButton } from '@/features/cart/components/add-button';
import { PriceLabel } from '@/features/catalog/components/price-label';
import { ProductTag } from '@/features/catalog/components/product-tag';
import { priceSummary, text } from '@/features/catalog/rules';
import type { Locale, Product } from '@/features/catalog/types';
import { Link } from '@/i18n/navigation';

export function DishCard({ product }: { product: Product }) {
  const locale = useLocale() as Locale;
  const name = text(product.name, locale);

  return (
    <li data-dish className="relative">
      {/* The whole dish page is fetched early. With only its shell, the photo would have nothing to grow into. */}
      <Link href={`/p/${product.id}`} prefetch
        className="group flex h-full flex-col overflow-hidden rounded-2xl border bg-card transition-transform active:scale-[0.97] motion-reduce:transition-none">
        <ViewTransition name={`dish-${product.id}`} share="grow" default="none">
          <span className="relative block aspect-square overflow-hidden">
            <Photo src={product.images[0]} alt="" sizes="(max-width: 768px) 50vw, 270px"
              className="transition-transform duration-500 group-hover:scale-105 motion-reduce:transition-none" />
          </span>
        </ViewTransition>
        <span className="flex flex-col items-start gap-0.5 p-3">
          <span className="font-bold">{name}</span>
          <span className="text-sm"><PriceLabel summary={priceSummary(product)} /></span>
          <ProductTag product={product} />
        </span>
      </Link>
      {/* Over the lower corner of the photo, but outside the link. */}
      <div className="pointer-events-none absolute inset-x-0 top-0 aspect-square">
        <AddButton product={{ id: product.id, name: product.name, variants: product.variants, soldOut: product.soldOut }}
          className="pointer-events-auto absolute end-2 bottom-2" />
      </div>
    </li>
  );
}
