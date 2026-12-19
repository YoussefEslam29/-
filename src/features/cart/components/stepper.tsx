'use client';

import { Minus, Plus, Trash2 } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { MOST } from '../rules';

const button = 'grid size-11 place-items-center rounded-full border bg-card disabled:opacity-40';

type Props = { name: string; value: number; onChange: (value: number) => void; /** With 0, the minus at 1 takes the dish out. */ min?: 0 | 1 };

export function Stepper({ name, value, onChange, min = 1 }: Props) {
  const t = useTranslations('Cart');
  const removes = min === 0 && value === 1;

  return (
    <div className="flex items-center gap-1">
      <button type="button" className={button} disabled={value <= min} onClick={() => onChange(value - 1)} aria-label={t(removes ? 'remove' : 'less', { name })}>
        {removes ? <Trash2 className="size-4" aria-hidden="true" /> : <Minus className="size-4" aria-hidden="true" />}
      </button>
      <output className="min-w-9 text-center font-bold" aria-label={t('quantity')}>{value}</output>
      <button type="button" className={button} disabled={value >= MOST} onClick={() => onChange(value + 1)} aria-label={t('more', { name })}>
        <Plus className="size-4" aria-hidden="true" />
      </button>
    </div>
  );
}
