import { useTranslations } from 'next-intl';
import { videoCover } from '@/lib/cloudinary';

/** Only the cover loads with the page. The video itself waits for a tap, because it is the heaviest thing on the site. */
export function DishVideo({ src, name }: { src: string; name: string }) {
  const t = useTranslations('Product');

  return (
    <section className="space-y-2">
      <h2 className="font-heading text-xl font-bold">{t('video')}</h2>
      <video src={src} poster={videoCover(src)} controls preload="none" playsInline aria-label={t('videoOf', { name })}
        className="aspect-[4/3] w-full rounded-3xl bg-black object-contain" />
    </section>
  );
}
