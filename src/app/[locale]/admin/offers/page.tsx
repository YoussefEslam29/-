import { getLocale, getTranslations } from 'next-intl/server';
import { Suspense } from 'react';
import { LineList } from '@/features/admin/components/line-list';
import { PageTop } from '@/features/admin/components/page-top';
import { ListSkeleton } from '@/features/catalog/components/list-skeleton';
import { cairoDay } from '@/features/catalog/daily';
import { text } from '@/features/catalog/rules';
import type { Locale } from '@/features/catalog/types';
import { dealState } from '@/features/deals/rules';
import { loadDeals } from '@/features/deals/source';
import { formatPrice } from '@/lib/money';
import { requireStaff } from '@/lib/session';

export default function OffersPage() {
  return <Suspense fallback={<ListSkeleton />}><Content /></Suspense>;
}

async function Content() {
  await requireStaff('manager');
  const t = await getTranslations('Admin');
  const locale = (await getLocale()) as Locale;
  const today = cairoDay(new Date());

  return (
    <>
      <PageTop title={t('tabs.offers')} add={{ href: '/admin/offers/new', label: t('offers.add') }} />
      <LineList none={t('offers.none')} lines={(await loadDeals()).map((offer) => {
        const state = dealState(offer, today);
        return {
          id: offer.id, href: `/admin/offers/${offer.id}`, name: text(offer.name, locale), detail: formatPrice(offer.pricePiastres, locale),
          image: offer.image ?? offer.poster, state: t(`offers.state.${state}`), good: state === 'running',
        };
      })} />
    </>
  );
}
