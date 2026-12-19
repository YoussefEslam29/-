import { getLocale, getTranslations } from 'next-intl/server';
import { Suspense } from 'react';
import { PageTop } from '@/features/admin/components/page-top';
import { ToggleList } from '@/features/admin/components/toggle-list';
import { toggleGroups } from '@/features/admin/lists';
import { ListSkeleton } from '@/features/catalog/components/list-skeleton';
import { cairoDay } from '@/features/catalog/daily';
import { loadCatalog } from '@/features/catalog/source';
import type { Locale } from '@/features/catalog/types';
import { requireStaff } from '@/lib/session';

export default function TodayPage() {
  return <Suspense fallback={<ListSkeleton />}><Content /></Suspense>;
}

async function Content() {
  await requireStaff();
  const t = await getTranslations('Admin');
  const today = cairoDay(new Date());
  const groups = toggleGroups(await loadCatalog(), (await getLocale()) as Locale, ({ todayOn }) => todayOn === today);

  return (
    <div className="space-y-6">
      <PageTop title={t('switches.today')} text={t('todayPage.text')} back={{ href: '/admin', label: t('back') }} />
      <ToggleList kind="today" groups={groups} on={t('todayPage.on')} off={t('todayPage.off')} />
    </div>
  );
}
