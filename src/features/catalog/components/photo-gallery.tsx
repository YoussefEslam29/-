import { ViewTransition } from 'react';
import { Photo } from '@/components/site/photo';

/** One photo fills the width. With more, the next one peeks in so people know to swipe. */
export function PhotoGallery({ id, images, name }: { id: string; images: string[]; name: string }) {
  const photos = images.length > 0 ? images : [undefined];
  const width = photos.length > 1 ? 'w-[88%]' : 'w-full';

  return (
    <ul className="flex snap-x snap-mandatory gap-2 overflow-x-auto">
      {photos.map((src, index) => (
        <li key={src ?? 'placeholder'}
          className={`relative aspect-[4/3] shrink-0 snap-center overflow-hidden rounded-3xl ${width}`}>
          {/* The first photo has the same name as the one on the home page card, so it grows out of it. */}
          <ViewTransition name={index === 0 ? `dish-${id}` : undefined} share="grow" default="none">
            <span className="absolute inset-0 block">
              <Photo src={src} alt={index === 0 ? name : `${name} ${index + 1}`} urgent={index === 0}
                sizes="(max-width: 768px) 100vw, 768px" />
            </span>
          </ViewTransition>
        </li>
      ))}
    </ul>
  );
}
