import { getLocale, getTranslations } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { PageTop } from '@/features/admin/components/page-top';
import { ProductForm } from '@/features/admin/components/product-form';
import { inOrder, productValues } from '@/features/admin/lists';
import { ListSkeleton } from '@/features/catalog/components/list-skeleton';
import { text } from '@/features/catalog/rules';
import { loadCatalog } from '@/features/catalog/source';
import type { Locale } from '@/features/catalog/types';
import { requireStaff } from '@/lib/session';

type Props = PageProps<'/[locale]/admin/products/[id]'>;

export default function ProductPage({ params }: Props) {
  return <Suspense fallback={<ListSkeleton />}><Content params={params} /></Suspense>;
}

/** /admin/products/new adds one. She may do that too; changing one is for the manager. */
async function Content({ params }: Pick<Props, 'params'>) {
  const { id } = await params;
  const adding = id === 'new';
  const staff = await requireStaff(adding ? 'owner' : 'manager');
  const t = await getTranslations('Admin');
  const locale = (await getLocale()) as Locale;
  const { categories, products } = await loadCatalog();
  const product = products.find((item) => item.id === id);
  if (!adding && !product) notFound();
  const back = staff.role === 'manager' ? { href: '/admin/products', label: t('toList') } : { href: '/admin/more', label: t('back') };

  return (
    <>
      <PageTop title={t(adding ? 'product.new' : 'product.edit')} back={back} />
      <ProductForm key={id} id={adding ? null : id} initial={productValues(product)}
        categories={inOrder(categories).map((category) => ({ id: category.id, name: text(category.name, locale) }))} />
    </>
  );
}
