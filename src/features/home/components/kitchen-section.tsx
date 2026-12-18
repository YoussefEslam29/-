import { useLocale, useTranslations } from 'next-intl';
import { Reveal } from '@/components/motion/reveal';
import { dailyPicks } from '@/features/catalog/daily';
import { text } from '@/features/catalog/rules';
import type { Catalog, Locale } from '@/features/catalog/types';
import { Link } from '@/i18n/navigation';
import { DishCard } from './dish-card';

export function KitchenSection({ catalog, day }: { catalog: Catalog; day: string }) {
  const locale = useLocale() as Locale;
  const t = useTranslations('Home');

  return (
    <section className="space-y-6">
      <h2 className="font-heading text-2xl font-bold">{t('fromKitchen')}</h2>
      {catalog.categories.map((category) => {
        const dishes = dailyPicks(
          catalog.products.filter((product) => product.categoryId === category.id), `${day}:${category.id}`);
        if (dishes.length === 0) return null;
        const name = text(category.name, locale);

        return (
          <div key={category.id}>
            <div className="mb-1 flex items-center justify-between gap-3">
              <h3 className="font-heading text-xl font-bold text-primary">{name}</h3>
              <Link href={`/menu/${category.id}`} aria-label={`${t('seeAll')}: ${name}`}
                className="flex min-h-11 items-center text-sm font-medium underline-offset-4 hover:underline">
                {t('seeAll')}
              </Link>
            </div>
            <Reveal as="ul" each className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
              {dishes.map((product) => <DishCard key={product.id} product={product} />)}
            </Reveal>
          </div>
        );
      })}
    </section>
  );
}
