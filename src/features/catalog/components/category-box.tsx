import { useLocale } from 'next-intl';
import { Photo } from '@/components/site/photo';
import { Link } from '@/i18n/navigation';
import { text } from '../rules';
import type { Category, Locale } from '../types';

export function CategoryBox({ categories }: { categories: Category[] }) {
  const locale = useLocale() as Locale;

  return (
    <ul className="grid grid-cols-2 gap-px overflow-hidden rounded-3xl border border-primary bg-primary/50">
      {categories.map((category) => (
        <li key={category.id} className="bg-card last:odd:col-span-2">
          <Link href={`/menu/${category.id}`} className="flex flex-col items-center gap-2 p-3 text-center">
            <span className="relative block aspect-[4/3] w-full overflow-hidden rounded-lg">
              <Photo src={category.image} alt="" sizes="(max-width: 768px) 50vw, 384px" />
            </span>
            <span className="font-heading text-lg font-bold">{text(category.name, locale)}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
