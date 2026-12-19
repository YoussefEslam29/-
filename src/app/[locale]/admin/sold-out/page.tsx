import { getLocale, getTranslations } from 'next-intl/server';
import { Suspense } from 'react';
import { PageTop } from '@/features/admin/components/page-top';
import { ToggleList } from '@/features/admin/components/toggle-list';
import { toggleGroups } from '@/features/admin/lists';
import { ListSkeleton } from '@/features/catalog/components/list-skeleton';
import { loadCatalog } from '@/features/catalog/source';
import type { Locale } from '@/features/catalog/types';
import { requireStaff } from '@/lib/session';

export default function SoldOutPage() {
  return <Suspense fallback={<ListSkeleton />}><Content /></Suspense>;
}

async function Content() {
  await requireStaff();
  const t = await getTranslations('Admin');
  const groups = toggleGroups(await loadCatalog(), (await getLocale()) as Locale, ({ soldOut }) => soldOut);

  return (
    <div className="space-y-6">
      <PageTop title={t('switches.soldOut')} text={t('soldOutPage.text')} back={{ href: '/admin', label: t('back') }} />
      <ToggleList kind="soldOut" groups={groups} on={t('soldOutPage.on')} off={t('soldOutPage.off')} />
    </div>
  );
}
