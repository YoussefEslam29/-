import { CookingPot } from 'lucide-react';
import Image from 'next/image';

type Props = { src?: string; alt: string; sizes: string; urgent?: boolean };

/** Put inside a positioned box with a fixed shape. `urgent` is for the one big photo at the top of a page. */
export function Photo({ src, alt, sizes, urgent = false }: Props) {
  if (src) {
    return (
      <Image src={src} alt={alt} fill sizes={sizes} className="object-cover"
        loading={urgent ? 'eager' : 'lazy'} fetchPriority={urgent ? 'high' : undefined} />
    );
  }

  return (
    <div className="flex size-full items-center justify-center bg-muted text-primary" aria-hidden="true">
      <CookingPot className="size-1/3" strokeWidth={1.4} />
    </div>
  );
}
