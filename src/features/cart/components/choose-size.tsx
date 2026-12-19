'use client';

import { ShoppingBag } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { useId, useState } from 'react';
import { useAwayUntil } from '@/components/site/site-context';
import { Button } from '@/components/ui/button';
import { PriceLabel } from '@/features/catalog/components/price-label';
import { text } from '@/features/catalog/rules';
import type { Locale, Product, Variant } from '@/features/catalog/types';
import { formatPrice } from '@/lib/money';
import { cn } from '@/lib/utils';
import { flyToCart } from '../fly';
import { cartStore } from '../store';
import { Stepper } from './stepper';

/** What the buttons need to know about a dish. */
export type Orderable = Pick<Product, 'id' | 'name' | 'variants' | 'soldOut'>;

const priceOf = ({ pricePiastres }: Variant) => (pricePiastres === null ? { kind: 'ask' as const } : { kind: 'exact' as const, piastres: pricePiastres });

/** Sizes, quantity and the button. Used on the dish page, and in the sheet that opens from a card. */
export function ChooseSize({ product, docked = false, onAdded }: { product: Orderable; docked?: boolean; onAdded?: () => void }) {
  const t = useTranslations('Cart');
  const words = useTranslations('Product');
  const locale = useLocale() as Locale;
  const group = useId();
  const away = useAwayUntil();
  const [chosenId, setChosenId] = useState(product.variants[0]?.id);
  const [quantity, setQuantity] = useState(1);

  const chosen = product.variants.find((variant) => variant.id === chosenId) ?? product.variants[0];
  if (!chosen) return null;
  const closed = product.soldOut || Boolean(away);
  const name = text(product.name, locale);

  function add(button: Element) {
    flyToCart(button);
    cartStore.add({ productId: product.id, variantId: chosen.id, quantity, pricePiastres: chosen.pricePiastres, name: product.name, label: chosen.label });
    setQuantity(1);
    onAdded?.();
  }

  return (
    <div className="space-y-4">
      {product.variants.length === 1 ? (
        <p className="flex justify-between gap-4 border-y py-3 text-base">
          <span>{text(chosen.label, locale)}</span>
          <PriceLabel summary={priceOf(chosen)} />
        </p>
      ) : (
        <fieldset>
          <legend className="mb-2 font-heading text-xl font-bold">{words('sizes')}</legend>
          <div className="flex flex-wrap gap-2">
            {product.variants.map((variant) => (
              <label key={variant.id}
                className={cn('flex min-h-11 items-center gap-2 rounded-full border bg-card px-4 text-base has-focus-visible:ring-3 has-focus-visible:ring-ring/50',
                  closed ? '' : 'cursor-pointer has-checked:border-primary has-checked:bg-primary has-checked:text-primary-foreground [&:has(:checked)_span]:text-inherit')}>
                <input type="radio" name={group} className="sr-only" disabled={closed} checked={variant.id === chosen.id} onChange={() => setChosenId(variant.id)} />
                <span>{text(variant.label, locale)}</span>
                <PriceLabel summary={priceOf(variant)} />
              </label>
            ))}
          </div>
        </fieldset>
      )}
      {!closed && (
        <>
          <div className="flex items-center justify-between text-base">
            <span className="font-bold">{t('quantity')}</span>
            <Stepper name={name} value={quantity} onChange={setQuantity} />
          </div>
          <div className={cn(docked && 'sticky bottom-[calc(5rem+env(safe-area-inset-bottom))] z-10 md:static')}>
            <Button className={cn('min-h-13 w-full text-base', docked && 'shadow-lg')} onClick={(event) => add(event.currentTarget)}>
              <ShoppingBag aria-hidden="true" />
              {chosen.pricePiastres === null ? t('add') : t('addPrice', { price: formatPrice(chosen.pricePiastres * quantity, locale) })}
            </Button>
          </div>
        </>
      )}
    </div>
  );
}
