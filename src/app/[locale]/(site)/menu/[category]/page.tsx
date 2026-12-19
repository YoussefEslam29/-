import type { Metadata } from 'next';
import { getLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { CategoryChips } from '@/features/catalog/components/category-chips';
import { ListSkeleton } from '@/features/catalog/components/list-skeleton';
import { ProductRow } from '@/features/catalog/components/product-row';
import { getCatalog } from '@/features/catalog/queries';
import { text } from '@/features/catalog/rules';
import type { Locale } from '@/features/catalog/types';

// The first visitor after a change waits for the new page. Without this they get the menu as it was at the last build.
export const ensureStatic = 'navigation';

type Props = PageProps<'/[locale]/menu/[category]'>;

export async function generateStaticParams() {
  const { categories } = await getCatalog();
  // Cache Components needs at least one entry, even for an empty database.
  return categories.length ? categories.map(({ id }) => ({ category: id })) : [{ category: '_' }];
}

async function findCategory(params: Props['params']) {
  const { category } = await params;
  const catalog = await getCatalog();
  return { catalog, found: catalog.categories.find((item) => item.id === category) };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { found } = await findCategory(params);
  const locale = (await getLocale()) as Locale;
  return found ? { title: text(found.name, locale) } : {};
}

export default function CategoryPage({ params }: Props) {
  return (
    <Suspense fallback={<ListSkeleton />}>
      <CategoryContent params={params} />
    </Suspense>
  );
}

async function CategoryContent({ params }: Pick<Props, 'params'>) {
  const { catalog, found } = await findCategory(params);
  if (!found) notFound();
  const locale = (await getLocale()) as Locale;

  return (
    <>
      <h1 className="font-heading text-3xl font-bold">{text(found.name, locale)}</h1>
      {found.description ? <p className="text-muted-foreground">{text(found.description, locale)}</p> : null}
      <CategoryChips categories={catalog.categories} current={found.id} />
      <ul>
        {catalog.products
          .filter((product) => product.categoryId === found.id)
          .map((product) => <ProductRow key={product.id} product={product} />)}
      </ul>
    </>
  );
}
