import { NextIntlClientProvider } from 'next-intl';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import messages from '@/messages/ar.json';
import { PhotoGallery } from './photo-gallery';

const intl = { locale: 'ar', messages, timeZone: 'Africa/Cairo', children: null };
const markup = (images: string[]) =>
  renderToStaticMarkup(createElement(NextIntlClientProvider, intl, createElement(PhotoGallery, { id: 'peas', images, name: 'بسلة' })));
const photoTags = (images: string[]) => markup(images).match(/<img[^>]*>/g) ?? [];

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
    expect(markup([])).toContain('الصورة جاية');
  });
});
