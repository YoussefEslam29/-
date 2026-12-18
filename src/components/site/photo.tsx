import { PhotoImage } from './photo-image';
import { Stamp } from './stamp';

type Props = { src?: string; alt: string; sizes: string; urgent?: boolean; className?: string };

/** Put inside a positioned box with a fixed shape. `urgent` is for the one big photo at the top of a page. */
export function Photo({ src, alt, sizes, urgent = false, className = '' }: Props) {
  if (!src) return <Stamp />;

  return (
    <PhotoImage src={src} alt={alt} fill sizes={sizes} className={`bg-muted object-cover ${className}`}
      loading={urgent ? 'eager' : 'lazy'} fetchPriority={urgent ? 'high' : undefined} />
  );
}
