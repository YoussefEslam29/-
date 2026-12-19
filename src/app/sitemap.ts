import type { MetadataRoute } from 'next';
import { getCatalog } from '@/features/catalog/queries';
import { isReady, isRunning } from '@/features/deals/rules';
import { getDeals } from '@/features/deals/source';
import { getToday } from '@/features/catalog/today';
import { siteUrl } from '@/lib/site';

/** Every public page, in both languages. A hidden dish is not in the catalog, so it is not here either. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [{ categories, products }, deals, today] = await Promise.all([getCatalog(), getDeals(), getToday()]);
  const running = deals.filter((deal) => !deal.hidden && isReady(deal) && isRunning(deal, today));
  const paths = [
    '', '/menu', '/occasions', '/about',
    ...categories.map(({ id }) => `/menu/${id}`), ...products.map(({ id }) => `/p/${id}`), ...running.map(({ id }) => `/deals/${id}`),
  ];

  return paths.flatMap((path) => {
    const languages = { ar: `${siteUrl()}${path || '/'}`, en: `${siteUrl()}/en${path}` };
    return [languages.ar, languages.en].map((url) => ({ url, alternates: { languages } }));
  });
}
