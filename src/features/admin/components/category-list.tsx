'use client';

import { ArrowDown, ArrowUp } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Photo } from '@/components/site/photo';
import { Link } from '@/i18n/navigation';
import { moveCategory } from '../menu-actions';
import { useAction } from './use-action';

export type CategoryLine = { id: string; name: string; image?: string; count: number; hidden: boolean };

const button = 'grid size-11 shrink-0 place-items-center rounded-full border bg-card hover:bg-accent disabled:opacity-40';

export function CategoryList({ categories }: { categories: CategoryLine[] }) {
  const t = useTranslations('Admin.categories');
  const products = useTranslations('Admin.products');
  const { busy, run, notice } = useAction();

  return (
    <>
      <ul>
        {categories.map(({ id, name, image, count, hidden }, index) => (
          <li key={id} className="flex items-center gap-2 border-b py-2 last:border-b-0">
            <Link href={`/admin/categories/${id}`} className="flex min-w-0 flex-1 items-center gap-3">
              <span className="relative size-14 shrink-0 overflow-hidden rounded-lg"><Photo src={image} alt="" sizes="56px" /></span>
              <span>
                <span className="block font-bold underline-offset-4 hover:underline">{name}</span>
                <span className="block text-sm text-muted-foreground">
                  {hidden ? products('hidden') : count === 0 ? t('empty') : t('count', { count })}
                </span>
              </span>
            </Link>
            <button type="button" className={button} disabled={busy || index === 0} aria-label={t('up', { name })} onClick={() => run(() => moveCategory(id, -1))}>
              <ArrowUp className="size-5" aria-hidden="true" />
            </button>
            <button type="button" className={button} disabled={busy || index === categories.length - 1} aria-label={t('down', { name })} onClick={() => run(() => moveCategory(id, 1))}>
              <ArrowDown className="size-5" aria-hidden="true" />
            </button>
          </li>
        ))}
      </ul>
      {notice}
    </>
  );
}
