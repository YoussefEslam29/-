import { getLocale, getTranslations } from 'next-intl/server';
import { Suspense } from 'react';
import { CategoryList } from '@/features/admin/components/category-list';
import { PageTop } from '@/features/admin/components/page-top';
import { inOrder } from '@/features/admin/lists';
import { ListSkeleton } from '@/features/catalog/components/list-skeleton';
import { text } from '@/features/catalog/rules';
import { loadCatalog } from '@/features/catalog/source';
import type { Locale } from '@/features/catalog/types';
import { requireStaff } from '@/lib/session';

export default function CategoriesPage() {
  return <Suspense fallback={<ListSkeleton />}><Content /></Suspense>;
}

async function Content() {
  await requireStaff('manager');
  const t = await getTranslations('Admin');
  const locale = (await getLocale()) as Locale;
  const { categories, products } = await loadCatalog();

  return (
    <>
      <PageTop title={t('tabs.categories')} add={{ href: '/admin/categories/new', label: t('categories.add') }} />
      <CategoryList categories={inOrder(categories).map(({ id, name, image, hidden }) => ({
        id, name: text(name, locale), image, hidden, count: products.filter(({ categoryId }) => categoryId === id).length,
      }))} />
    </>
  );
}
