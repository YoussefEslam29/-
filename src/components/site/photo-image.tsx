'use client';

import Image, { type ImageLoader, type ImageProps } from 'next/image';
import { useState } from 'react';
import { isCloudinary, photoUrl } from '@/lib/cloudinary';
import { Stamp } from './stamp';

const cloudinaryLoader: ImageLoader = ({ src, width }) => photoUrl(src, width);

/** A photo that turns into her stamp if it cannot load, even when it failed before this script arrived. */
export function PhotoImage({ alt, ...props }: ImageProps) {
  const [failed, setFailed] = useState(false);
  if (failed) return <Stamp />;

  return (
    <Image alt={alt} {...props} loader={typeof props.src === 'string' && isCloudinary(props.src) ? cloudinaryLoader : undefined} onError={() => setFailed(true)}
      ref={(image) => { if (image?.complete && image.naturalWidth === 0) setFailed(true); }} />
  );
}
