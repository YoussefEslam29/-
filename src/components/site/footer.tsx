import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { site, whatsappUrl } from '@/lib/site';
import { GroupCard } from './group-card';

const link = 'flex min-h-11 min-w-11 items-center underline-offset-4 hover:underline';

export function Footer() {
  const t = useTranslations('About');
  const nav = useTranslations('Nav');

  return (
    <footer className="mx-auto mt-10 max-w-6xl border-t px-4 py-6 text-sm text-muted-foreground">
      <p>{t('delivery')}</p>
      <div className="flex flex-wrap gap-x-5">
        <Link href="/about" className={link}>{nav('about')}</Link>
        <a href={whatsappUrl()} className={link}>{nav('whatsapp')}</a>
        <a href={site.phoneHref} className={link}><bdi dir="ltr">{site.phoneDisplay}</bdi></a>
        <a href={site.facebook} className={link}>{t('facebook')}</a>
      </div>
      <GroupCard />
    </footer>
  );
}
