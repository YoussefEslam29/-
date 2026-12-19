import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { CartView } from '@/features/cart/components/cart-view';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('Cart');
  return { title: t('title') };
}

export default async function CartPage() {
  const t = await getTranslations('Cart');

  return (
    // As tall as the screen, so the footer does not jump up when the phone turns out to have an empty cart.
    <div className="min-h-svh space-y-4">
      <h1 className="font-heading text-3xl font-bold">{t('title')}</h1>
      <CartView />
    </div>
  );
}
