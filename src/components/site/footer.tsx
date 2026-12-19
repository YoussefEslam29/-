import { useLocale, useTranslations } from 'next-intl';
import { text } from '@/features/catalog/rules';
import type { Locale } from '@/features/catalog/types';
import type { Settings } from '@/features/settings/rules';
import { Link } from '@/i18n/navigation';
import { phoneDisplay } from '@/lib/input';
import { site, whatsappUrl } from '@/lib/site';
import { GroupCard } from './group-card';

const link = 'flex min-h-11 min-w-11 items-center underline-offset-4 hover:underline';

export function Footer({ settings }: { settings: Settings }) {
  const locale = useLocale() as Locale;
  const t = useTranslations('About');
  const nav = useTranslations('Nav');

  return (
    <footer className="mx-auto mt-10 max-w-6xl border-t px-4 py-6 text-sm text-muted-foreground">
      <p>{settings.delivery ? text(settings.delivery, locale) : t('delivery')}</p>
      <div className="flex flex-wrap gap-x-5">
        <Link href="/about" className={link}>{nav('about')}</Link>
        <a href={whatsappUrl(settings.whatsapp)} className={link}>{nav('whatsapp')}</a>
        <a href={`tel:+${settings.whatsapp}`} className={link}><bdi dir="ltr">{phoneDisplay(settings.whatsapp)}</bdi></a>
        <a href={site.facebook} className={link}>{t('facebook')}</a>
      </div>
      <GroupCard link={settings.group} />
    </footer>
  );
}
