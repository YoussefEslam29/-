'use client';

import { Eye, EyeOff, Pencil } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useOptimistic, useState } from 'react';
import { Photo } from '@/components/site/photo';
import { Input } from '@/components/ui/input';
import { normalize } from '@/features/catalog/rules';
import { Link } from '@/i18n/navigation';
import { cn } from '@/lib/utils';
import { setProductHidden } from '../menu-actions';
import { useAction } from './use-action';

export type ProductLine = { id: string; name: string; image?: string; price: string | null; category: string; hidden: boolean };

const button = 'grid size-11 shrink-0 place-items-center rounded-full border bg-card hover:bg-accent';

export function ProductList({ products }: { products: ProductLine[] }) {
  const t = useTranslations('Admin.products');
  const { run, notice } = useAction();
  const [query, setQuery] = useState('');
  const [shown, change] = useOptimistic(products, (now, change: { id: string; hidden: boolean }) =>
    now.map((item) => (item.id === change.id ? { ...item, hidden: change.hidden } : item)));
  const wanted = normalize(query);
  const found = shown.filter(({ name }) => normalize(name).includes(wanted));

  return (
    <>
      <Input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder={t('search')} aria-label={t('search')} className="min-h-11 bg-card" />
      {found.length === 0 && <p className="py-8 text-center text-muted-foreground">{t('none')}</p>}
      <ul>
        {found.map(({ id, name, image, price, category, hidden }) => (
          <li key={id} className="flex items-center gap-3 border-b py-2 last:border-b-0">
            <span className={cn('relative size-14 shrink-0 overflow-hidden rounded-lg', hidden && 'opacity-50')}><Photo src={image} alt="" sizes="56px" /></span>
            <div className="min-w-0 flex-1">
              <p className="font-bold">{name}</p>
              <p className="text-sm text-muted-foreground">
                <span className={price ? 'font-bold text-primary' : undefined}>{price ?? t('noPrice')}</span> · {hidden ? t('hidden') : category}
              </p>
            </div>
            <button type="button" className={button} aria-label={t(hidden ? 'show' : 'hide', { name })}
              onClick={() => run(() => setProductHidden(id, !hidden), { before: () => change({ id, hidden: !hidden }) })}>
              {hidden ? <EyeOff className="size-5" aria-hidden="true" /> : <Eye className="size-5" aria-hidden="true" />}
            </button>
            <Link href={`/admin/products/${id}`} className={button} aria-label={t('edit', { name })}><Pencil className="size-5" aria-hidden="true" /></Link>
          </li>
        ))}
      </ul>
      {notice}
    </>
  );
}
