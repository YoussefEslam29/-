import { getTranslations } from 'next-intl/server';
import { Reveal } from '@/components/motion/reveal';
import { Photo } from '@/components/site/photo';
import { buttonVariants } from '@/components/ui/button';
import { CategoryBox } from '@/features/catalog/components/category-box';
import { getCatalog } from '@/features/catalog/queries';
import { getToday } from '@/features/catalog/today';
import { KitchenSection } from '@/features/home/components/kitchen-section';
import { whatsappUrl } from '@/lib/site';
import { cn } from '@/lib/utils';

export default async function HomePage() {
  const t = await getTranslations('Home');
  const [catalog, day] = await Promise.all([getCatalog(), getToday()]);

  return (
    <div className="col-span-full! -mt-4">
      <div className="px-4 pt-8 text-center">
        <h1 className="font-heading text-3xl font-bold">{t('slogan')}</h1>
        <p className="text-muted-foreground">{t('tagline')}</p>
      </div>
      <div className="mx-auto max-w-6xl space-y-10 px-4 pt-8">
        <section className="space-y-3">
          <h2 className="font-heading text-2xl font-bold">{t('categories')}</h2>
          <CategoryBox categories={catalog.categories} />
        </section>
        <KitchenSection catalog={catalog} day={day} />
        <Reveal as="section" className="overflow-hidden rounded-3xl border border-primary bg-card text-center md:grid md:grid-cols-2 md:items-center">
          <div className="relative aspect-[4/3]">
            <Photo src="/photos/decor/special.jpg" alt="" sizes="(max-width: 768px) 100vw, 560px" />
          </div>
          <div className="p-5">
            <h2 className="font-heading text-2xl font-bold">{t('customTitle')}</h2>
            <p className="mb-3 text-muted-foreground">{t('customText')}</p>
            <a href={whatsappUrl(t('customMessage'))} className={cn(buttonVariants(), 'min-h-11 px-6')}>
              {t('customButton')}
            </a>
          </div>
        </Reveal>
      </div>
    </div>
  );
}
