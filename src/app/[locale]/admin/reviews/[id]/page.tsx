import { getTranslations } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { ReviewForm } from '@/features/admin/components/review-form';
import { PageTop } from '@/features/admin/components/page-top';
import { reviewValues } from '@/features/admin/lists';
import { ListSkeleton } from '@/features/catalog/components/list-skeleton';
import { loadReviews } from '@/features/reviews/source';
import { requireStaff } from '@/lib/session';

type Props = PageProps<'/[locale]/admin/reviews/[id]'>;

export default function ReviewPage({ params }: Props) {
  return <Suspense fallback={<ListSkeleton />}><Content params={params} /></Suspense>;
}

async function Content({ params }: Pick<Props, 'params'>) {
  const { id } = await params;
  const adding = id === 'new';
  await requireStaff('manager');
  const t = await getTranslations('Admin');
  const review = adding ? undefined : (await loadReviews()).find((item) => item.id === id);
  if (!adding && !review) notFound();

  return (
    <>
      <PageTop title={t(adding ? 'review.new' : 'review.edit')} back={{ href: '/admin/reviews', label: t('toList') }} />
      <ReviewForm key={id} id={adding ? null : id} initial={reviewValues(review)} />
    </>
  );
}
