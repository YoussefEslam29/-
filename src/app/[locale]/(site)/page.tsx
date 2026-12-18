import { getLocale, getTranslations } from 'next-intl/server';
import { Reveal } from '@/components/motion/reveal';
import { Photo } from '@/components/site/photo';
import { buttonVariants } from '@/components/ui/button';
import { CategoryBox } from '@/features/catalog/components/category-box';
import { dailyPicks } from '@/features/catalog/daily';
import { getCatalog } from '@/features/catalog/queries';
import { text } from '@/features/catalog/rules';
import { getToday } from '@/features/catalog/today';
import type { Locale } from '@/features/catalog/types';
import { HomeSearch } from '@/features/home/components/home-search';
import { KitchenSection } from '@/features/home/components/kitchen-section';
import { Welcome } from '@/features/home/components/welcome';
import { whatsappUrl } from '@/lib/site';
import { cn } from '@/lib/utils';

export default async function HomePage() {
  const locale = (await getLocale()) as Locale;
  const t = await getTranslations('Home');
  const [catalog, day] = await Promise.all([getCatalog(), getToday()]);
  const ideas = dailyPicks(catalog.products, `${day}:ideas`, 6).map((item) => text(item.name, locale));

  return (
    <div className="col-span-full! -mt-4">
      <Welcome />
      {catalog.products.length > 0 && (
        <div className="px-4">
          <HomeSearch catalog={catalog} day={day} ideas={ideas} />
        </div>
      )}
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
