import type { Metadata } from 'next';
import { NextIntlClientProvider } from 'next-intl';
import { getMessages, getTranslations } from 'next-intl/server';
import { Suspense } from 'react';
import { LanguageButton } from '@/components/site/language-button';
import { ThemeButton } from '@/components/site/theme-button';
import { KeepSignedIn, ManagerTabs } from '@/features/admin/components/staff-bar';
import { Link } from '@/i18n/navigation';
import { getStaff } from '@/lib/session';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('Admin');
  return { title: t('title'), robots: { index: false, follow: false } };
}

export default async function AdminLayout({ children }: LayoutProps<'/[locale]/admin'>) {
  const t = await getTranslations('Admin');

  return (
    <NextIntlClientProvider messages={await getMessages()}>
      <header className="sticky top-0 z-20 mb-6 border-b bg-background">
        <div className="mx-auto flex h-16 max-w-3xl items-center justify-between gap-2 px-4">
          <Link href="/admin" className="flex min-h-11 items-center font-heading text-xl font-bold text-primary">{t('title')}</Link>
          <div className="flex items-center gap-2">
            <Link href="/" className="flex min-h-11 items-center px-1 text-sm underline underline-offset-4">{t('site')}</Link>
            <Suspense fallback={<span className="size-11" />}><LanguageButton /></Suspense>
            <ThemeButton />
          </div>
        </div>
        <Suspense><StaffBar /></Suspense>
      </header>
      <main className="mx-auto max-w-3xl px-4 pb-28">{children}</main>
    </NextIntlClientProvider>
  );
}

async function StaffBar() {
  const staff = await getStaff();
  if (!staff) return null;
  return <><KeepSignedIn />{staff.role === 'manager' && <ManagerTabs />}</>;
}
