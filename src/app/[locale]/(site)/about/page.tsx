import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { buttonVariants } from '@/components/ui/button';
import { site, whatsappUrl } from '@/lib/site';
import { cn } from '@/lib/utils';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('About');
  return { title: t('title') };
}

export default async function AboutPage() {
  const t = await getTranslations('About');
  const nav = await getTranslations('Nav');
  const outline = cn(buttonVariants({ variant: 'outline' }), 'min-h-11');

  return (
    <div className="space-y-4">
      <h1 className="font-heading text-3xl font-bold">{t('title')}</h1>
      <p>{t('story')}</p>
      <p>{t('delivery')}</p>
      <p>{t('payment')}</p>
      <div className="flex flex-wrap gap-2">
        <a href={whatsappUrl()} className={cn(buttonVariants(), 'min-h-11')}>{nav('whatsapp')}</a>
        <a href={site.phoneHref} className={outline}>{t('call')}</a>
        <a href={site.facebook} className={outline}>{t('facebook')}</a>
      </div>
      <p className="text-sm text-muted-foreground">{t('privacy')}</p>
    </div>
  );
}
