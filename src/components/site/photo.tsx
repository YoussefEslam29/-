import { CookingPot } from 'lucide-react';
import Image from 'next/image';

/** Put inside a positioned box with a fixed shape. */
export function Photo({ src, alt, sizes }: { src?: string; alt: string; sizes: string }) {
  if (src) return <Image src={src} alt={alt} fill sizes={sizes} className="object-cover" />;

  return (
    <div className="flex size-full items-center justify-center bg-muted text-primary" aria-hidden="true">
      <CookingPot className="size-1/3" strokeWidth={1.4} />
    </div>
  );
}
