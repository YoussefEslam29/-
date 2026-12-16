'use client';

import { useLocale, useTranslations } from 'next-intl';
import { Link, usePathname } from '@/i18n/navigation';

export function LanguageButton() {
  const locale = useLocale();
  const pathname = usePathname();
  const t = useTranslations('Nav');
  const other = locale === 'ar' ? 'en' : 'ar';

  return (
    <Link href={pathname} locale={other} aria-label={t('language')}
      className="flex min-h-11 min-w-11 items-center justify-center rounded-full border transition-colors hover:bg-accent text-sm font-bold">
      {other === 'en' ? 'EN' : 'ع'}
    </Link>
  );
}
