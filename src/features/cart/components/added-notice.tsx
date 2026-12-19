'use client';

import { useLocale, useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';
import { Notice } from '@/components/site/notice';
import { text } from '@/features/catalog/rules';
import type { Locale } from '@/features/catalog/types';
import { Link } from '@/i18n/navigation';
import type { CartLine } from '../rules';
import { cartStore } from '../store';

const SHOW_MS = 5000;

export function AddedNotice() {
  const t = useTranslations('Cart');
  const locale = useLocale() as Locale;
  const [line, setLine] = useState<CartLine | null>(null);

  useEffect(() => cartStore.onAdded(setLine), []);
  useEffect(() => {
    if (!line) return;
    const timer = setTimeout(() => setLine(null), SHOW_MS);
    return () => clearTimeout(timer);
  }, [line]);

  // At the top, so it does not cover the button on the dish page or the + of the next dish.
  return (
    <Notice className="top-18 bottom-auto md:top-20 md:bottom-auto">
      {line && (
        <>
          <span>{t('added', { name: text(line.name, locale) })}</span>
          <Link href="/cart" onClick={() => setLine(null)} className="flex min-h-11 shrink-0 items-center font-bold underline underline-offset-4">{t('see')}</Link>
        </>
      )}
    </Notice>
  );
}
