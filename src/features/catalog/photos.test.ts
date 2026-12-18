import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { categoryPhotos, productPhotos } from './photos';
import { sampleCatalog } from './sample';

describe('photos', () => {
  it('point at files that exist', () => {
    for (const src of [...Object.values(productPhotos).flat(), ...Object.values(categoryPhotos)]) {
      expect(existsSync(`public${src}`), src).toBe(true);
    }
  });

  it('belong to dishes and categories that exist, and reach the built-in menu', () => {
    for (const [id, images] of Object.entries(productPhotos)) {
      expect(sampleCatalog.products.find((product) => product.id === id)?.images, id).toEqual(images);
    }
    for (const [id, image] of Object.entries(categoryPhotos)) {
      expect(sampleCatalog.categories.find((category) => category.id === id)?.image, id).toBe(image);
    }
  });
});
