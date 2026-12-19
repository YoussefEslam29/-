import type { Metadata } from 'next';
import { getLocale, getTranslations } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { Photo } from '@/components/site/photo';
import { PhotoImage } from '@/components/site/photo-image';
import { buttonVariants } from '@/components/ui/button';
import { ListSkeleton } from '@/features/catalog/components/list-skeleton';
import { text } from '@/features/catalog/rules';
import { getToday } from '@/features/catalog/today';
import type { Locale } from '@/features/catalog/types';
import { isReady, isRunning } from '@/features/deals/rules';
import type { ReadyDeal } from '@/features/deals/types';
import { getDeals } from '@/features/deals/source';
import { getSettings } from '@/features/settings/queries';
import { isAway } from '@/features/settings/rules';
import { Link } from '@/i18n/navigation';
import { shareUrl } from '@/lib/cloudinary';
import { dayLabel } from '@/lib/days';
import { formatPrice } from '@/lib/money';
import { whatsappUrl } from '@/lib/site';
import { cn } from '@/lib/utils';

// The first visitor after a change waits for the new page. Without this they get the menu as it was at the last build.
export const ensureStatic = 'navigation';

type Props = PageProps<'/[locale]/deals/[id]'>;

const readyDeals = async () => (await getDeals()).filter((deal) => isReady(deal) && !deal.hidden) as ReadyDeal[];

export async function generateStaticParams() {
  const deals = await readyDeals();
  return deals.length ? deals.map(({ id }) => ({ id })) : [{ id: '_' }];
}

async function findDeal(params: Props['params']) {
  const { id } = await params;
  return (await readyDeals()).find((deal) => deal.id === id);
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const deal = await findDeal(params);
  if (!deal) return {};
  const name = text(deal.name, (await getLocale()) as Locale);
  return { title: name, openGraph: { type: 'website', title: name, images: [shareUrl(deal.image)] } };
}

export default function DealPage({ params }: Props) {
  return (
    <Suspense fallback={<ListSkeleton />}>
      <DealContent params={params} />
    </Suspense>
  );
}

async function DealContent({ params }: Pick<Props, 'params'>) {
  const deal = await findDeal(params);
  if (!deal) notFound();
  const locale = (await getLocale()) as Locale;
  const t = await getTranslations('Deals');
  const home = await getTranslations('Home');
  const settings = await getSettings();
  const name = text(deal.name, locale);
  const today = await getToday();
  const running = isRunning(deal, today);

  return (
    <article className="space-y-4">
      <div className="relative aspect-[4/3] overflow-hidden rounded-3xl">
        <Photo src={deal.image} alt={name} urgent sizes="(max-width: 768px) 100vw, 736px" />
      </div>
      <h1 className="font-heading text-3xl font-bold">{name}</h1>
      <p>{text(deal.contents, locale)}</p>
      {running ? (
        <>
          <p className="text-2xl font-bold text-primary">
            {formatPrice(deal.pricePiastres, locale)}
            {deal.oldPricePiastres && (
              <s className="ms-3 text-base font-normal text-muted-foreground">{t('was', { price: formatPrice(deal.oldPricePiastres, locale) })}</s>
            )}
          </p>
          <p className="font-medium text-offer">{t('until', { date: dayLabel(deal.lastDay, locale) })}</p>
          {/* The holiday banner at the top says when orders are back. */}
          {!isAway(settings, today) && (
            <a href={whatsappUrl(settings.whatsapp, t('orderMessage', { name }))} className={cn(buttonVariants(), 'min-h-12 w-full text-base')}>{t('order')}</a>
          )}
        </>
      ) : (
        <>
          <p className="text-xl font-bold text-offer">{t('ended')}</p>
          <Link href="/menu" className={cn(buttonVariants({ variant: 'outline' }), 'min-h-11 w-full')}>{home('seeMenu')}</Link>
        </>
      )}
      {deal.poster && (
        <PhotoImage src={deal.poster} alt={t('poster')} width={1200} height={1250} sizes="(max-width: 768px) 100vw, 736px" className="h-auto w-full rounded-3xl" />
      )}
    </article>
  );
}
