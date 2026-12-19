import { useTranslations } from 'next-intl';
import { Reveal } from '@/components/motion/reveal';
import type { Product } from '@/features/catalog/types';
import { DishCard } from './dish-card';

/** What she cooked today. It is not on the page at all on a day without cooking. */
export function TodaySection({ dishes }: { dishes: Product[] }) {
  const t = useTranslations('Home');
  if (dishes.length === 0) return null;

  return (
    <section className="space-y-3">
      <h2 className="font-heading text-2xl font-bold">{t('today')}</h2>
      <Reveal as="ul" each className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
        {dishes.map((product) => <DishCard key={product.id} product={product} />)}
      </Reveal>
    </section>
  );
}
