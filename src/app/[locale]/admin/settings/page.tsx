import { getTranslations } from 'next-intl/server';
import { Suspense } from 'react';
import { PageTop } from '@/features/admin/components/page-top';
import { SettingsForm } from '@/features/admin/components/settings-form';
import { settingsValues } from '@/features/admin/lists';
import { ListSkeleton } from '@/features/catalog/components/list-skeleton';
import { loadSettings } from '@/features/settings/queries';
import ar from '@/messages/ar.json';
import { requireStaff } from '@/lib/session';

export default function SettingsPage() {
  return <Suspense fallback={<ListSkeleton />}><Content /></Suspense>;
}

async function Content() {
  await requireStaff('manager');
  const t = await getTranslations('Admin');
  const initial = settingsValues(await loadSettings());

  return (
    <>
      <PageTop title={t('tabs.settings')} />
      <SettingsForm initial={initial} originals={{ tagline: ar.Home.tagline, story: ar.About.story, delivery: ar.About.delivery }} />
    </>
  );
}
