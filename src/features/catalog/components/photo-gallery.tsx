import { Photo } from '@/components/site/photo';

/** One photo fills the width. With more, the next one peeks in so people know to swipe. */
export function PhotoGallery({ images, name }: { images: string[]; name: string }) {
  const photos = images.length > 0 ? images : [undefined];
  const width = photos.length > 1 ? 'w-[88%]' : 'w-full';

  return (
    <ul className="flex snap-x snap-mandatory gap-2 overflow-x-auto">
      {photos.map((src, index) => (
        <li key={src ?? 'placeholder'}
          className={`relative aspect-[4/3] shrink-0 snap-center overflow-hidden rounded-3xl ${width}`}>
          <Photo src={src} alt={index === 0 ? name : `${name} ${index + 1}`} urgent={index === 0}
            sizes="(max-width: 768px) 100vw, 768px" />
        </li>
      ))}
    </ul>
  );
}
