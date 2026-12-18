import { useLocale } from 'next-intl';
import { Reveal } from '@/components/motion/reveal';
import { Photo } from '@/components/site/photo';
import { Link } from '@/i18n/navigation';
import { text } from '../rules';
import type { Category, Locale } from '../types';

export function CategoryBox({ categories }: { categories: Category[] }) {
  const locale = useLocale() as Locale;

  return (
    <Reveal as="ul" each className="grid grid-cols-2 gap-px overflow-hidden rounded-3xl border border-primary bg-primary/50 md:auto-cols-fr md:grid-flow-col md:grid-cols-none">
      {categories.map((category) => (
        <li key={category.id} className="bg-card max-md:last:odd:col-span-2">
          <Link href={`/menu/${category.id}`}
            className="group flex flex-col items-center gap-2 p-3 text-center transition-transform active:scale-[0.97] motion-reduce:transition-none">
            <span className="relative block aspect-[4/3] w-full overflow-hidden rounded-lg">
              <Photo src={category.image} alt="" sizes="(max-width: 768px) 50vw, 270px"
                className="transition-transform duration-500 group-hover:scale-105 motion-reduce:transition-none" />
            </span>
            <span className="font-heading text-lg font-bold">{text(category.name, locale)}</span>
          </Link>
        </li>
      ))}
    </Reveal>
  );
}
