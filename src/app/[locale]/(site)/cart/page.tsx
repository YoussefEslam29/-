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
    <div className="space-y-4">
      <h1 className="font-heading text-3xl font-bold">{t('title')}</h1>
      <CartView />
    </div>
  );
}
