import { useTranslations } from 'next-intl';
import { Suspense } from 'react';
import { Link } from '@/i18n/navigation';
import { LanguageButton } from './language-button';
import { ThemeButton } from './theme-button';

export function Header() {
  const t = useTranslations('Meta');
  const nav = useTranslations('Nav');

  return (
    <header className="mx-auto flex max-w-3xl items-center justify-between gap-3 px-4 py-3">
      <Link href="/" className="flex min-h-11 items-center font-heading text-2xl font-bold text-primary">{t('title')}</Link>
      <div className="flex items-center gap-2">
        <nav className="hidden gap-4 md:flex">
          <Link href="/menu" className="flex min-h-11 items-center">{nav('menu')}</Link>
          <Link href="/about" className="flex min-h-11 items-center">{nav('about')}</Link>
        </nav>
        <Suspense fallback={<span className="size-11" />}>
          <LanguageButton />
        </Suspense>
        <ThemeButton />
      </div>
    </header>
  );
}
