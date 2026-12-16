'use client';

import { useTranslations } from 'next-intl';
import { Link, usePathname } from '@/i18n/navigation';
import { cn } from '@/lib/utils';
import { currentMark } from './nav';

const links = [
  { href: '/', label: 'home' },
  { href: '/menu', label: 'menu' },
  { href: '/about', label: 'about' },
] as const;

/** Without a pathname it shows the links with none marked, so the bar keeps its shape while the address loads. */
export function HeaderLinksView({ pathname }: { pathname?: string }) {
  const t = useTranslations('Nav');

  return (
    <nav aria-label={t('label')} className="hidden md:flex">
      {links.map(({ href, label }) => {
        const current = currentMark(href, pathname);
        return (
          <Link key={href} href={href} aria-current={current}
            className={cn(
              'relative flex h-16 items-center px-4 font-medium transition-colors hover:text-primary',
              // The gold line sits on the bar's own bottom line
              'after:absolute after:inset-x-4 after:-bottom-px after:h-0.5 after:rounded-full after:bg-primary after:transition-transform motion-reduce:after:transition-none',
              current ? 'text-primary' : 'after:scale-x-0 hover:after:scale-x-100',
            )}>
            {t(label)}
          </Link>
        );
      })}
    </nav>
  );
}

export function HeaderLinks() {
  return <HeaderLinksView pathname={usePathname()} />;
}
