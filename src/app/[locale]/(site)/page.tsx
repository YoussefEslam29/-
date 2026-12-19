import { getLocale, getTranslations } from 'next-intl/server';
import { Reveal } from '@/components/motion/reveal';
import { Photo } from '@/components/site/photo';
import { buttonVariants } from '@/components/ui/button';
import { CategoryBox } from '@/features/catalog/components/category-box';
import { dailyPicks, todaysDishes } from '@/features/catalog/daily';
import { getCatalog } from '@/features/catalog/queries';
import { priceSummary, text } from '@/features/catalog/rules';
import { getToday } from '@/features/catalog/today';
import type { Locale, Product } from '@/features/catalog/types';
import { getOrders } from '@/features/counts/source';
import { getDeals } from '@/features/deals/source';
import { HomeSearch } from '@/features/home/components/home-search';
import { KitchenSection } from '@/features/home/components/kitchen-section';
import { Slider, type Slide } from '@/features/home/components/slider';
import { TodaySection } from '@/features/home/components/today-section';
import { Welcome } from '@/features/home/components/welcome';
import { homeSlides } from '@/features/home/slides';
import { ReviewsSection } from '@/features/reviews/components/reviews-section';
import { getReviews } from '@/features/reviews/source';
import { getSettings } from '@/features/settings/queries';
import { Link } from '@/i18n/navigation';
import { formatPrice } from '@/lib/money';
import { cn } from '@/lib/utils';

// The first visitor after a change waits for the new page. Without this they get the menu as it was at the last build.
export const ensureStatic = 'navigation';

export default async function HomePage() {
  const locale = (await getLocale()) as Locale;
  const t = await getTranslations('Home');
  const product = await getTranslations('Product');
  const deal = await getTranslations('Deals');
  const [catalog, allDeals, settings, reviews, day] = await Promise.all([getCatalog(), getDeals(), getSettings(), getReviews(), getToday()]);
  const orders = await getOrders(day);

  const priceOf = (item: Product): string => {
    const summary = priceSummary(item);
    if (summary.kind === 'ask') return product('priceOnWhatsapp');
    const price = formatPrice(summary.piastres, locale);
    return summary.kind === 'from' ? product('from', { price }) : price;
  };

  const { deals, dishes, popular } = homeSlides(allDeals, catalog.products, day, orders);
  const slides: Slide[] = [
    ...deals.map((item) => ({
      id: `deal-${item.id}`, href: `/deals/${item.id}`, image: item.image, tag: 'deal' as const,
      name: text(item.name, locale), price: formatPrice(item.pricePiastres, locale),
      ...(item.oldPricePiastres ? { oldPrice: deal('was', { price: formatPrice(item.oldPricePiastres, locale) }) } : {}),
    })),
    ...dishes.map((item) => ({
      id: item.id, href: `/p/${item.id}`, image: item.images[0], name: text(item.name, locale), price: priceOf(item),
      ...(popular.has(item.id) ? { tag: 'popular' as const } : {}),
    })),
  ];
  const cooked = todaysDishes(catalog.products, day);
  // A dish is on the page once, so its photo has one place to grow from.
  const others = { ...catalog, products: catalog.products.filter((item) => !cooked.includes(item)) };
  const ideas = dailyPicks(catalog.products, `${day}:ideas`, 6).map((item) => text(item.name, locale));

  return (
    <div className="col-span-full! -mt-4">
      <Welcome tagline={settings.tagline && text(settings.tagline, locale)} />
      {catalog.products.length > 0 && (
        <div className="px-4">
          <HomeSearch catalog={catalog} day={day} ideas={ideas} />
        </div>
      )}
      {slides.length > 0 && <Slider title={deals.length > 0 ? deal('title') : deal('titleNoDeals')} slides={slides} />}
      <div className="mx-auto max-w-6xl space-y-10 px-4 pt-8">
        <TodaySection dishes={cooked} />
        {catalog.categories.length > 0 && (
          <section className="space-y-3">
            <h2 className="font-heading text-2xl font-bold">{t('categories')}</h2>
            <CategoryBox categories={catalog.categories} />
          </section>
        )}
        <KitchenSection catalog={others} day={day} orders={orders} />
        <Reveal as="section" className="overflow-hidden rounded-3xl border border-primary bg-card text-center md:grid md:grid-cols-2 md:items-center">
          <div className="relative aspect-[4/3]">
            <Photo src="/photos/decor/special.jpg" alt="" sizes="(max-width: 768px) 100vw, 560px" />
          </div>
          <div className="p-5">
            <h2 className="font-heading text-2xl font-bold">{t('customTitle')}</h2>
            <p className="mb-3 text-muted-foreground">{t('customText')}</p>
            <Link href="/occasions" className={cn(buttonVariants(), 'min-h-11 px-6')}>{t('customButton')}</Link>
          </div>
        </Reveal>
        <ReviewsSection reviews={reviews} />
      </div>
    </div>
  );
}
