import { useLocale, useTranslations } from 'next-intl';
import type { Locale } from '@/features/catalog/types';
import { dayLabel } from '@/lib/days';

export function AwayBanner({ until }: { until: string }) {
  const t = useTranslations('Cart');
  const locale = useLocale() as Locale;
  return <p className="col-span-full! -mt-4 mb-4 bg-offer px-4 py-3 text-center font-bold text-background">{t('away', { day: dayLabel(until, locale) })}</p>;
}
