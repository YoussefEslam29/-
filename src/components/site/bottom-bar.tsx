'use client';

import { House, MessageCircle, UtensilsCrossed, type LucideIcon } from 'lucide-react';
import { useTranslations } from 'next-intl';
import type { ReactNode } from 'react';
import { CartIcon } from '@/features/cart/components/cart-icon';
import { Link, usePathname } from '@/i18n/navigation';
import { currentMark } from './nav';
import { useWhatsapp } from './site-context';

const item = 'group flex min-h-16 flex-1 flex-col items-center justify-center gap-1 text-xs font-medium text-muted-foreground aria-[current]:font-bold aria-[current]:text-primary';

function Bubble({ children }: { children: ReactNode }) {
  return (
    <span className="rounded-full px-4 py-1 transition-colors group-aria-[current]:bg-primary group-aria-[current]:text-primary-foreground motion-reduce:transition-none">
      {children}
    </span>
  );
}

const ItemIcon = ({ icon: Icon }: { icon: LucideIcon }) => <Bubble><Icon className="size-5" aria-hidden="true" /></Bubble>;

export function BottomBar() {
  const t = useTranslations('Nav');
  const pathname = usePathname();
  const whatsapp = useWhatsapp();

  return (
    <nav aria-label={t('label')}
      className="fixed inset-x-0 bottom-0 z-10 flex border-t bg-card pb-[env(safe-area-inset-bottom)] shadow-[0_-4px_16px_rgb(43_27_20/0.08)] md:hidden">
      <Link href="/" className={item} aria-current={currentMark('/', pathname)}>
        <ItemIcon icon={House} />{t('home')}
      </Link>
      <Link href="/menu" className={item} aria-current={currentMark('/menu', pathname)}>
        <ItemIcon icon={UtensilsCrossed} />{t('menu')}
      </Link>
      <Link href="/cart" className={item} aria-current={currentMark('/cart', pathname)}>
        <Bubble><CartIcon /></Bubble>{t('cart')}
      </Link>
      <a href={whatsapp()} className={item}>
        <ItemIcon icon={MessageCircle} />{t('whatsapp')}
      </a>
    </nav>
  );
}
