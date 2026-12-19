import { getLocale, getTranslations } from 'next-intl/server';
import { Suspense } from 'react';
import { PageTop } from '@/features/admin/components/page-top';
import { ProductList } from '@/features/admin/components/product-list';
import { inOrder } from '@/features/admin/lists';
import { ListSkeleton } from '@/features/catalog/components/list-skeleton';
import { groupedByCategory, priceSummary, text } from '@/features/catalog/rules';
import { loadCatalog } from '@/features/catalog/source';
import type { Locale } from '@/features/catalog/types';
import { formatPrice } from '@/lib/money';
import { requireStaff } from '@/lib/session';

export default function ProductsPage() {
  return <Suspense fallback={<ListSkeleton />}><Content /></Suspense>;
}

async function Content() {
  await requireStaff('manager');
  const t = await getTranslations('Admin');
  const product = await getTranslations('Product');
  const locale = (await getLocale()) as Locale;
  const { categories, products } = await loadCatalog();
  const names = new Map(categories.map(({ id, name }) => [id, text(name, locale)]));

  return (
    <>
      <PageTop title={t('tabs.products')} add={{ href: '/admin/products/new', label: t('products.add') }} />
      <ProductList products={groupedByCategory(products, inOrder(categories)).map((item) => {
        const summary = priceSummary(item);
        const price = summary.kind === 'ask' ? null : formatPrice(summary.piastres, locale);
        return {
          id: item.id, name: text(item.name, locale), image: item.images[0], hidden: item.hidden, category: names.get(item.categoryId) ?? '',
          price: price && summary.kind === 'from' ? product('from', { price }) : price,
        };
      })} />
    </>
  );
}
