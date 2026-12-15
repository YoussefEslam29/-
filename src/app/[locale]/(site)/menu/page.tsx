import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { CategoryChips } from '@/features/catalog/components/category-chips';
import { ProductSearch } from '@/features/catalog/components/product-search';
import { getCatalog } from '@/features/catalog/queries';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('Menu');
  return { title: t('title') };
}

export default async function MenuPage() {
  const t = await getTranslations('Menu');
  const { categories, products } = await getCatalog();

  return (
    <>
      <h1 className="font-heading text-3xl font-bold">{t('title')}</h1>
      <CategoryChips categories={categories} />
      <ProductSearch products={products} />
    </>
  );
}
