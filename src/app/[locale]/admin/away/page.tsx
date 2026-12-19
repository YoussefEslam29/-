import { getLocale, getTranslations } from 'next-intl/server';
import { Suspense } from 'react';
import { AwayForm } from '@/features/admin/components/away-form';
import { PageTop } from '@/features/admin/components/page-top';
import { ListSkeleton } from '@/features/catalog/components/list-skeleton';
import { cairoDay } from '@/features/catalog/daily';
import type { Locale } from '@/features/catalog/types';
import { loadSettings } from '@/features/settings/queries';
import { isAway } from '@/features/settings/rules';
import { addDays, dayLabel } from '@/lib/days';
import { requireStaff } from '@/lib/session';

export default function AwayPage() {
  return <Suspense fallback={<ListSkeleton />}><Content /></Suspense>;
}

async function Content() {
  await requireStaff();
  const t = await getTranslations('Admin');
  const locale = (await getLocale()) as Locale;
  const settings = await loadSettings();
  const today = cairoDay(new Date());
  const until = isAway(settings, today) && settings.awayUntil;

  return (
    <>
      <PageTop title={t('switches.away')} text={t('awayPage.text')} back={{ href: '/admin', label: t('back') }} />
      <AwayForm until={until ? dayLabel(until, locale) : undefined} first={addDays(today, 1)} />
    </>
  );
}
