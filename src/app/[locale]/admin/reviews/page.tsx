import { getTranslations } from 'next-intl/server';
import { Suspense } from 'react';
import { LineList } from '@/features/admin/components/line-list';
import { PageTop } from '@/features/admin/components/page-top';
import { ListSkeleton } from '@/features/catalog/components/list-skeleton';
import { loadReviews } from '@/features/reviews/source';
import { requireStaff } from '@/lib/session';

export default function ReviewsPage() {
  return <Suspense fallback={<ListSkeleton />}><Content /></Suspense>;
}

async function Content() {
  await requireStaff('manager');
  const t = await getTranslations('Admin');

  return (
    <>
      <PageTop title={t('tabs.reviews')} add={{ href: '/admin/reviews/new', label: t('reviews.add') }} />
      <LineList none={t('reviews.none')} lines={(await loadReviews()).map(({ id, name, text, image, published }) => ({
        id, href: `/admin/reviews/${id}`, name, detail: text, image, state: t(published ? 'reviews.published' : 'reviews.draft'), good: published,
      }))} />
    </>
  );
}
