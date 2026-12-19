import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { Photo } from '@/components/site/photo';
import { OccasionForm } from '@/features/occasions/components/occasion-form';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('Occasions');
  return { title: t('title'), openGraph: { type: 'website', title: t('title'), images: ['/share.png'] } };
}

export default async function OccasionsPage() {
  const t = await getTranslations('Occasions');

  return (
    <div className="space-y-4">
      <div className="relative aspect-[2/1] overflow-hidden rounded-3xl">
        <Photo src="/photos/decor/special.jpg" alt="" urgent sizes="(max-width: 768px) 100vw, 736px" />
      </div>
      <h1 className="font-heading text-3xl font-bold">{t('title')}</h1>
      <p className="text-muted-foreground">{t('text')}</p>
      <OccasionForm />
    </div>
  );
}
