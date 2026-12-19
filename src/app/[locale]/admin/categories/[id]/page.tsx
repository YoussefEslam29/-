import { getTranslations } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { CategoryForm } from '@/features/admin/components/category-form';
import { PageTop } from '@/features/admin/components/page-top';
import { categoryValues } from '@/features/admin/lists';
import { ListSkeleton } from '@/features/catalog/components/list-skeleton';
import { loadCatalog } from '@/features/catalog/source';
import { requireStaff } from '@/lib/session';

type Props = PageProps<'/[locale]/admin/categories/[id]'>;

export default function CategoryPage({ params }: Props) {
  return <Suspense fallback={<ListSkeleton />}><Content params={params} /></Suspense>;
}

async function Content({ params }: Pick<Props, 'params'>) {
  const { id } = await params;
  const adding = id === 'new';
  const staff = await requireStaff(adding ? 'owner' : 'manager');
  const t = await getTranslations('Admin');
  const category = (await loadCatalog()).categories.find((item) => item.id === id);
  if (!adding && !category) notFound();
  const back = staff.role === 'manager' ? { href: '/admin/categories', label: t('toList') } : { href: '/admin/more', label: t('back') };

  return (
    <>
      <PageTop title={t(adding ? 'category.new' : 'category.edit')} back={back} />
      <CategoryForm key={id} id={adding ? null : id} initial={categoryValues(category)} />
    </>
  );
}
