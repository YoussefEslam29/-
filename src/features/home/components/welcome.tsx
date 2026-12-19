import Image from 'next/image';
import { useTranslations } from 'next-intl';

/** Dark chocolate in both themes, so the gold name always reads well. The search bar sits over its lower edge. */
export function Welcome({ tagline }: { tagline?: string }) {
  const t = useTranslations('Home');
  const meta = useTranslations('Meta');

  return (
    <div className="relative overflow-hidden bg-[#2b1b14] px-4 pt-4 pb-28 text-center text-[#fbf6ec] md:pt-10 md:pb-40">
      <Image src="/photos/decor/welcome.jpg" alt="" width={1200} height={363} loading="eager" fetchPriority="high"
        sizes="100vw" className="absolute inset-x-0 bottom-0 h-3/5 w-full object-cover md:h-2/3" />
      <div className="absolute inset-0 bg-linear-to-b from-[#2b1b14] from-40% to-[#2b1b14]/20" />
      <div className="relative">
        <p className="gold-shine pt-1 pb-3 md:pb-4 font-heading text-5xl leading-normal font-bold md:text-6xl md:leading-normal">{meta('title')}</p>
        <h1 className="font-heading text-xl font-bold">{t('slogan')}</h1>
        <p className="text-sm text-[#cdbba8]">{tagline ?? t('tagline')}</p>
      </div>
    </div>
  );
}
