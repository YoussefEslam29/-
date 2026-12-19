'use client';

import { useTranslations } from 'next-intl';
import { useWhatsapp } from '@/components/site/whatsapp-context';
import { Button, buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export default function ErrorPage({ retry }: { error: unknown; retry: () => void }) {
  const t = useTranslations('Errors');
  const nav = useTranslations('Nav');
  const whatsapp = useWhatsapp();

  return (
    <div className="flex flex-col items-center gap-4 py-16 text-center">
      <h1 className="font-heading text-2xl font-bold">{t('title')}</h1>
      <p className="text-muted-foreground">{t('text')}</p>
      <a href={whatsapp()} className={cn(buttonVariants(), 'min-h-11')}>{nav('whatsapp')}</a>
      <Button variant="outline" className="min-h-11" onClick={() => retry()}>{t('retry')}</Button>
    </div>
  );
}
