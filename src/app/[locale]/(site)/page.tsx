import { getTranslations } from 'next-intl/server';
import { buttonVariants } from '@/components/ui/button';
import { CategoryBox } from '@/features/catalog/components/category-box';
import { ProductRow } from '@/features/catalog/components/product-row';
import { getCatalog } from '@/features/catalog/queries';
import { Link } from '@/i18n/navigation';
import { whatsappUrl } from '@/lib/site';
import { cn } from '@/lib/utils';

export default async function HomePage() {
  const t = await getTranslations('Home');
  const { categories, products } = await getCatalog();

  return (
    <div className="space-y-8">
      <div className="pt-4 text-center">
        <h1 className="font-heading text-3xl font-bold">{t('slogan')}</h1>
        <p className="text-muted-foreground">{t('tagline')}</p>
      </div>

      <section className="space-y-3">
        <h2 className="font-heading text-2xl font-bold">{t('categories')}</h2>
        <CategoryBox categories={categories} />
      </section>

      <section>
        <h2 className="font-heading text-2xl font-bold">{t('fromKitchen')}</h2>
        <ul>{products.slice(0, 4).map((product) => <ProductRow key={product.id} product={product} />)}</ul>
        <Link href="/menu" className={cn(buttonVariants({ variant: 'outline' }), 'min-h-11 w-full')}>
          {t('seeMenu')}
        </Link>
      </section>

      <section className="rounded-3xl border border-primary bg-card p-5 text-center">
        <h2 className="font-heading text-2xl font-bold">{t('customTitle')}</h2>
        <p className="mb-3 text-muted-foreground">{t('customText')}</p>
        <a href={whatsappUrl(t('customMessage'))} className={cn(buttonVariants(), 'min-h-11')}>
          {t('customButton')}
        </a>
      </section>
    </div>
  );
}
