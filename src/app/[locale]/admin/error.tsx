'use client';

import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';

export default function AdminError({ retry }: { error: unknown; retry: () => void }) {
  const t = useTranslations('Errors');

  return (
    <div className="flex flex-col items-center gap-4 py-16 text-center">
      <h1 className="font-heading text-2xl font-bold">{t('title')}</h1>
      <Button className="min-h-11" onClick={() => retry()}>{t('retry')}</Button>
    </div>
  );
}
