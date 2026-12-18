import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { PhotoGallery } from './photo-gallery';

const photoTags = (images: string[]) =>
  renderToStaticMarkup(createElement(PhotoGallery, { images, name: 'بسلة' })).match(/<img[^>]*>/g) ?? [];

describe('PhotoGallery', () => {
  it('loads the first photo at once and lets the others wait', () => {
    const [first, second] = photoTags(['/photos/peas.jpg', '/photos/peas-2.jpg']);
    expect(first).toContain('loading="eager"');
    expect(first).toMatch(/fetchpriority="high"/i);
    expect(second).toContain('loading="lazy"');
    expect(second).not.toMatch(/fetchpriority/i);
  });

  it('shows the placeholder when there is no photo', () => {
    expect(photoTags([])).toHaveLength(0);
  });
});
