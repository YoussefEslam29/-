'use client';

import { Plus, X } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { useRef, useState } from 'react';
import { useAwayUntil } from '@/components/site/site-context';
import { Sheet, SheetClose, SheetContent, SheetTitle } from '@/components/ui/sheet';
import { text } from '@/features/catalog/rules';
import type { Locale } from '@/features/catalog/types';
import { cn } from '@/lib/utils';
import { flyToCart } from '../fly';
import { cartStore } from '../store';
import { ChooseSize, type Orderable } from './choose-size';

/** The round + on a card or a row. One size goes straight to the cart, several open a sheet to choose from. */
export function AddButton({ product, className }: { product: Orderable; className?: string }) {
  const t = useTranslations('Cart');
  const locale = useLocale() as Locale;
  const away = useAwayUntil();
  const button = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  if (product.soldOut || away || product.variants.length === 0) return null;

  const name = text(product.name, locale);
  const [only, another] = product.variants;

  function press() {
    if (another) {
      setOpen(true);
      return;
    }
    if (button.current) flyToCart(button.current);
    cartStore.add({ productId: product.id, variantId: only.id, quantity: 1, pricePiastres: only.pricePiastres, name: product.name, label: only.label });
  }

  return (
    <>
      <button ref={button} type="button" onClick={press} aria-label={t('addName', { name })} aria-haspopup={another ? 'dialog' : undefined}
        className={cn('grid size-11 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground shadow-md transition-transform active:scale-90 motion-reduce:transition-none', className)}>
        <Plus className="size-5" aria-hidden="true" />
      </button>
      {another && (
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetContent side="bottom" showCloseButton={false}
            className="mx-auto max-h-[85dvh] max-w-xl overflow-y-auto rounded-t-3xl p-4 pb-[calc(1rem+env(safe-area-inset-bottom))] motion-reduce:transition-none">
            <div className="flex items-center justify-between gap-3">
              <SheetTitle className="text-2xl font-bold">{name}</SheetTitle>
              <SheetClose className="grid size-11 shrink-0 place-items-center rounded-full border bg-card" aria-label={t('close')}>
                <X className="size-5" aria-hidden="true" />
              </SheetClose>
            </div>
            <ChooseSize product={product} onAdded={() => setOpen(false)} />
          </SheetContent>
        </Sheet>
      )}
    </>
  );
}
