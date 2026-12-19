import { useTranslations } from 'next-intl';
import { Reveal } from '@/components/motion/reveal';
import { PhotoImage } from '@/components/site/photo-image';
import type { Review } from '../types';

/** What clients really said, in their words. Nothing shows until there is one. */
export function ReviewsSection({ reviews }: { reviews: Review[] }) {
  const t = useTranslations('Home');
  if (reviews.length === 0) return null;

  return (
    <Reveal as="section" className="space-y-3">
      <h2 className="font-heading text-2xl font-bold">{t('reviews')}</h2>
      {/* The edge of the next one shows, so people know to swipe. A keyboard scrolls it too. */}
      <ul tabIndex={0} aria-label={t('reviews')} className="-mx-4 flex snap-x scroll-px-4 gap-3 overflow-x-auto px-4 pb-2">
        {reviews.map(({ id, name, text, image }) => (
          <li key={id} className="w-[80%] max-w-sm shrink-0 snap-start">
            <figure className="flex h-full flex-col gap-3 rounded-2xl border bg-card p-4">
              {image && (
                <span className="relative block h-72 overflow-hidden rounded-lg bg-muted">
                  <PhotoImage src={image} alt={t('reviewImage', { name })} fill sizes="320px" className="object-contain" />
                </span>
              )}
              {text && <blockquote className="flex-1 whitespace-pre-line" dir="auto">«{text}»</blockquote>}
              <figcaption className="font-bold text-primary">{name}</figcaption>
            </figure>
          </li>
        ))}
      </ul>
    </Reveal>
  );
}
