import { getTranslations } from 'next-intl/server';
import { Suspense } from 'react';
import { PageTop } from '@/features/admin/components/page-top';
import { buttonVariants } from '@/components/ui/button';
import { ListSkeleton } from '@/features/catalog/components/list-skeleton';
import { Link } from '@/i18n/navigation';
import { requireStaff } from '@/lib/session';
import { cn } from '@/lib/utils';

export default function MorePage() {
  return <Suspense fallback={<ListSkeleton />}><Content /></Suspense>;
}

async function Content() {
  await requireStaff();
  const t = await getTranslations('Admin');
  const button = cn(buttonVariants({ variant: 'outline' }), 'min-h-14 w-full border-primary text-lg');

  return (
    <div className="space-y-3">
      <PageTop title={t('switches.more')} text={t('switches.moreText')} back={{ href: '/admin', label: t('back') }} />
      <Link href="/admin/products/new" className={button}>{t('products.add')}</Link>
      <Link href="/admin/categories/new" className={button}>{t('categories.add')}</Link>
    </div>
  );
}
