'use client';

import { ShoppingBag } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { countItems } from '../rules';
import { useCart } from '../store';

/** The bag with the number of pieces on it. A dish that was just added flies here. */
export function CartIcon() {
  const t = useTranslations('Cart');
  const count = countItems(useCart() ?? []);

  return (
    <span data-cart-icon className="relative block">
      <ShoppingBag className="size-5" aria-hidden="true" />
      {count > 0 && (
        <>
          {/* A new key on every change plays the small jump again. */}
          <span key={count} aria-hidden="true"
            className="absolute -end-3 -top-2.5 grid h-5 min-w-5 animate-in place-items-center rounded-full border border-card bg-[#a94e5e] px-1 text-xs font-bold text-[#fbf6ec] zoom-in-50 motion-reduce:animate-none">
            {count > 99 ? '99+' : count}
          </span>
          <span className="sr-only">{t('count', { count })}</span>
        </>
      )}
    </span>
  );
}
