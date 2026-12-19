import { useLocale, useTranslations } from 'next-intl';
import { Reveal } from '@/components/motion/reveal';
import { dailyPicks, type Orders } from '@/features/catalog/daily';
import { text } from '@/features/catalog/rules';
import type { Catalog, Locale } from '@/features/catalog/types';
import { Link } from '@/i18n/navigation';
import { DishCard } from './dish-card';

export function KitchenSection({ catalog, day, orders }: { catalog: Catalog; day: string; orders: Orders }) {
  const locale = useLocale() as Locale;
  const t = useTranslations('Home');

  const rows = catalog.categories
    .map((category) => ({
      category,
      dishes: dailyPicks(
        catalog.products.filter((product) => product.categoryId === category.id), `${day}:${category.id}`, 4, orders),
    }))
    .filter(({ dishes }) => dishes.length > 0);
  if (rows.length === 0) return null;

  return (
    <section className="space-y-6">
      <h2 className="font-heading text-2xl font-bold">{t('fromKitchen')}</h2>
      {rows.map(({ category, dishes }) => {
        const name = text(category.name, locale);

        return (
          <div key={category.id}>
            <div className="mb-1 flex items-center justify-between gap-3">
              <h3 className="font-heading text-xl font-bold text-primary">{name}</h3>
              <Link href={`/menu/${category.id}`} aria-label={`${t('seeAll')}: ${name}`}
                className="flex min-h-11 min-w-11 items-center justify-end text-sm font-medium underline-offset-4 hover:underline">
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
