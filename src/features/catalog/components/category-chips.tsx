import { useLocale, useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { text } from '../rules';
import type { Category, Locale } from '../types';

export function CategoryChips({ categories, current }: { categories: Category[]; current?: string }) {
  const locale = useLocale() as Locale;
  const t = useTranslations('Menu');
  // The row starts scrolled to the chosen chip. Browsers without this property start at the first one.
  const chip = (active: boolean) =>
    `flex min-h-11 shrink-0 items-center rounded-full border px-4 text-sm font-medium ${
      active ? 'bg-primary text-primary-foreground [scroll-initial-target:nearest]' : 'bg-card'
    }`;

  return (
    <nav className="flex gap-2 overflow-x-auto py-2">
      <Link href="/menu" className={chip(!current)}>{t('all')}</Link>
      {categories.map((category) => (
        <Link key={category.id} href={`/menu/${category.id}`} className={chip(current === category.id)}>
          {text(category.name, locale)}
        </Link>
      ))}
    </nav>
  );
}
