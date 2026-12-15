'use client';

import { House, MessageCircle, UtensilsCrossed } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Link, usePathname } from '@/i18n/navigation';
import { whatsappUrl } from '@/lib/site';

const item = 'flex min-h-14 flex-1 flex-col items-center justify-center gap-1 text-xs font-medium';

export function BottomBar() {
  const t = useTranslations('Nav');
  const pathname = usePathname();
  const tone = (active: boolean) => `${item} ${active ? 'text-primary' : 'text-muted-foreground'}`;

  return (
    <nav aria-label={t('label')}
      className="fixed inset-x-0 bottom-0 z-10 flex border-t bg-card pb-[env(safe-area-inset-bottom)] shadow-[0_-4px_16px_rgb(43_27_20/0.08)] md:hidden">
      <Link href="/" className={tone(pathname === '/')} aria-current={pathname === '/' ? 'page' : undefined}>
        <House className="size-5" aria-hidden="true" />{t('home')}
      </Link>
      <Link href="/menu" className={tone(pathname.startsWith('/menu'))}>
        <UtensilsCrossed className="size-5" aria-hidden="true" />{t('menu')}
      </Link>
      <a href={whatsappUrl()} className={tone(false)}>
        <MessageCircle className="size-5" aria-hidden="true" />{t('whatsapp')}
      </a>
    </nav>
  );
}
