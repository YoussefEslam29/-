import type { Metadata } from 'next';
import { getLocale, getTranslations } from 'next-intl/server';
import { buttonVariants } from '@/components/ui/button';
import { text } from '@/features/catalog/rules';
import type { Locale } from '@/features/catalog/types';
import { getSettings } from '@/features/settings/queries';
import { site, whatsappUrl } from '@/lib/site';
import { cn } from '@/lib/utils';

// The first visitor after a change waits for the new page. Without this they get the menu as it was at the last build.
export const ensureStatic = 'navigation';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('About');
  return { title: t('title') };
}

export default async function AboutPage() {
  const t = await getTranslations('About');
  const nav = await getTranslations('Nav');
  const locale = (await getLocale()) as Locale;
  const { whatsapp, story, delivery, cash, instapay } = await getSettings();
  const outline = cn(buttonVariants({ variant: 'outline' }), 'min-h-11');

  return (
    <div className="space-y-4">
      <h1 className="font-heading text-3xl font-bold">{t('title')}</h1>
      <p className="whitespace-pre-line">{story ? text(story, locale) : t('story')}</p>
      <p>{delivery ? text(delivery, locale) : t('delivery')}</p>
      <p>{t('payment', { how: cash && instapay ? 'both' : cash ? 'cash' : 'instapay' })}</p>
      <div className="flex flex-wrap gap-2">
        <a href={whatsappUrl(whatsapp)} className={cn(buttonVariants(), 'min-h-11')}>{nav('whatsapp')}</a>
        <a href={`tel:+${whatsapp}`} className={outline}>{t('call')}</a>
        <a href={site.facebook} className={outline}>{t('facebook')}</a>
      </div>
      <p className="text-sm text-muted-foreground">{t('privacy')}</p>
    </div>
  );
}
