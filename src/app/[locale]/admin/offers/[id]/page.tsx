import { getTranslations } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { OfferForm } from '@/features/admin/components/offer-form';
import { PageTop } from '@/features/admin/components/page-top';
import { offerValues } from '@/features/admin/lists';
import { ListSkeleton } from '@/features/catalog/components/list-skeleton';
import { loadDeals } from '@/features/deals/source';
import { requireStaff } from '@/lib/session';

type Props = PageProps<'/[locale]/admin/offers/[id]'>;

export default function OfferPage({ params }: Props) {
  return <Suspense fallback={<ListSkeleton />}><Content params={params} /></Suspense>;
}

async function Content({ params }: Pick<Props, 'params'>) {
  const { id } = await params;
  const adding = id === 'new';
  await requireStaff('manager');
  const t = await getTranslations('Admin');
  const offer = adding ? undefined : (await loadDeals()).find((item) => item.id === id);
  if (!adding && !offer) notFound();

  return (
    <>
      <PageTop title={t(adding ? 'offer.new' : 'offer.edit')} back={{ href: '/admin/offers', label: t('toList') }} />
      <OfferForm key={id} id={adding ? null : id} initial={offerValues(offer)} />
    </>
  );
}
