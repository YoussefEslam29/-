import { MessageCircle } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Suspense } from 'react';
import { buttonVariants } from '@/components/ui/button';
import { CartIcon } from '@/features/cart/components/cart-icon';
import { Link } from '@/i18n/navigation';
import { whatsappUrl } from '@/lib/site';
import { cn } from '@/lib/utils';
import { HeaderLinks, HeaderLinksView } from './header-links';
import { LanguageButton } from './language-button';
import { ThemeButton } from './theme-button';

export function Header({ whatsapp }: { whatsapp: string }) {
  const t = useTranslations('Meta');
  const nav = useTranslations('Nav');

  return (
    <header className="sticky top-0 z-20 mb-4 border-b bg-background">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-3 px-4 md:grid md:h-16 md:grid-cols-[1fr_auto_1fr]">
        <Link href="/" className="flex min-h-11 items-center justify-self-start font-heading text-2xl font-bold whitespace-nowrap text-primary">{t('title')}</Link>
        <Suspense fallback={<HeaderLinksView />}>
          <HeaderLinks />
        </Suspense>
        <div className="flex items-center justify-end gap-2">
          <Link href="/cart" className="hidden min-h-11 items-center gap-4 rounded-full border bg-card px-4 font-medium md:flex"><CartIcon />{nav('cart')}</Link>
          <a href={whatsappUrl(whatsapp)} className={cn(buttonVariants(), 'hidden min-h-11 px-4 md:inline-flex')}>
            <MessageCircle aria-hidden="true" />{nav('whatsapp')}
          </a>
          <Suspense fallback={<span className="size-11" />}>
            <LanguageButton />
          </Suspense>
          <ThemeButton />
        </div>
      </div>
    </header>
  );
}
