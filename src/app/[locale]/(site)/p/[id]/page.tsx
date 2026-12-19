import type { Metadata } from 'next';
import { getLocale, getTranslations } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { buttonVariants } from '@/components/ui/button';
import { ChooseSize } from '@/features/cart/components/choose-size';
import { DishVideo } from '@/features/catalog/components/dish-video';
import { ListSkeleton } from '@/features/catalog/components/list-skeleton';
import { PhotoGallery } from '@/features/catalog/components/photo-gallery';
import { ProductTag } from '@/features/catalog/components/product-tag';
import { ShareButton } from '@/features/catalog/components/share-button';
import { getCatalog } from '@/features/catalog/queries';
import { text } from '@/features/catalog/rules';
import type { Locale } from '@/features/catalog/types';
import { getSettings } from '@/features/settings/queries';
import { shareUrl } from '@/lib/cloudinary';
import { whatsappUrl } from '@/lib/site';
import { cn } from '@/lib/utils';

// The first visitor after a change waits for the new page. Without this they get the menu as it was at the last build.
export const ensureStatic = 'navigation';

type Props = PageProps<'/[locale]/p/[id]'>;

export async function generateStaticParams() {
  const { products } = await getCatalog();
  return products.length ? products.map(({ id }) => ({ id })) : [{ id: '_' }];
}

async function findProduct(params: Props['params']) {
  const { id } = await params;
  const { products } = await getCatalog();
  return products.find((product) => product.id === id);
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const product = await findProduct(params);
  if (!product) return {};
  const locale = (await getLocale()) as Locale;
  const name = text(product.name, locale);
  return { title: name, openGraph: { type: 'website', title: name, images: [shareUrl(product.images[0] ?? '/share.png')] } };
}

export default function ProductPage({ params }: Props) {
  return (
    <Suspense fallback={<ListSkeleton />}>
      <ProductContent params={params} />
    </Suspense>
  );
}

async function ProductContent({ params }: Pick<Props, 'params'>) {
  const product = await findProduct(params);
  if (!product) notFound();
  const locale = (await getLocale()) as Locale;
  const t = await getTranslations('Product');
  const { whatsapp } = await getSettings();
  const name = text(product.name, locale);

  return (
    <article data-dish className="space-y-4">
      <PhotoGallery id={product.id} images={product.images} name={name} />
      <h1 className="font-heading text-3xl font-bold">{name}</h1>
      {product.description ? <p>{text(product.description, locale)}</p> : null}
      <ProductTag product={product} />
      <ChooseSize product={{ id: product.id, name: product.name, variants: product.variants, soldOut: product.soldOut }} docked />
      <div className="flex flex-wrap gap-2">
        <a href={whatsappUrl(whatsapp, t('askMessage', { name }))} className={cn(buttonVariants({ variant: 'outline' }), 'min-h-11 flex-1')}>
          {t('ask')}
        </a>
        <ShareButton title={name} />
      </div>
      {product.video && <DishVideo src={product.video} name={name} />}
    </article>
  );
}
