'use client';

import Image, { type ImageProps } from 'next/image';
import { useState } from 'react';
import { Stamp } from './stamp';

/** A photo that turns into her stamp if it cannot load, even when it failed before this script arrived. */
export function PhotoImage({ alt, ...props }: ImageProps) {
  const [failed, setFailed] = useState(false);
  if (failed) return <Stamp />;

  return (
    <Image alt={alt} {...props} onError={() => setFailed(true)}
      ref={(image) => { if (image?.complete && image.naturalWidth === 0) setFailed(true); }} />
  );
}
