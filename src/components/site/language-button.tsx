'use client';

import { useLocale, useTranslations } from 'next-intl';
import { Link, usePathname } from '@/i18n/navigation';

export function LanguageButton() {
  const locale = useLocale();
  const pathname = usePathname();
  const t = useTranslations('Nav');
  const other = locale === 'ar' ? 'en' : 'ar';
  const short = other === 'en' ? 'EN' : 'ع';

  return (
    <Link href={pathname} locale={other} lang={other} aria-label={`${short} (${t('language')})`} // starts with what is on the button, for people who say it out loud
      className="flex min-h-11 min-w-11 items-center justify-center rounded-full border transition-colors hover:bg-accent text-sm font-bold">
      {short}
    </Link>
  );
}
