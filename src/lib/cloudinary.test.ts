import { describe, expect, test } from 'vitest';
import { isCloudinary, isOurPhoto, isOurVideo, photoUrl, shareUrl, videoCover } from './cloudinary';
import { signature } from './cloudinary-sign';

const photo = 'https://res.cloudinary.com/demo/image/upload/v1/sonaa/a.jpg';
const video = 'https://res.cloudinary.com/demo/video/upload/v1/sonaa/a.mp4';

// The example in Cloudinary's own documentation.
test('signs the way Cloudinary expects', () => {
  expect(signature({ timestamp: '1315060510', public_id: 'sample_image', eager: 'w_400,h_300,c_pad|w_260,h_200,c_crop' }, 'abcd'))
    .toBe('bfd09f95f331f558cbd1320e67aa8d488770583e');
});

describe('photo addresses', () => {
  test('only a few widths are ever asked for', () => {
    expect(photoUrl(photo, 88)).toBe('https://res.cloudinary.com/demo/image/upload/c_limit,f_auto,q_auto,w_160/v1/sonaa/a.jpg');
    expect(photoUrl(photo, 640)).toContain('w_640/');
    expect(photoUrl(photo, 3840)).toContain('w_1600/');
  });
  test('a shared link gets a wide jpg, which WhatsApp can show', () => {
    expect(shareUrl(photo)).toBe('https://res.cloudinary.com/demo/image/upload/c_fill,f_jpg,g_auto,h_630,q_auto,w_1200/v1/sonaa/a.jpg');
    expect(shareUrl('/photos/peas.jpg')).toBe('/photos/peas.jpg');
  });
  test('a video shows one of its own frames', () => {
    expect(videoCover(video)).toBe('https://res.cloudinary.com/demo/video/upload/v1/sonaa/a.jpg');
  });
  test('knows its own addresses', () => {
    expect(isCloudinary(photo)).toBe(true);
    expect(isCloudinary('/photos/peas.jpg')).toBe(false);
  });
});

describe('what may be saved', () => {
  test.each([photo, '/photos/peas.jpg', '/photos/covers/home.jpg'])('%s', (url) => expect(isOurPhoto(url, 'demo')).toBe(true));
  test.each([
    'https://example.com/a.jpg', 'https://res.cloudinary.com/other/image/upload/v1/a.jpg', 'javascript:alert(1)',
    '/photos/../secret', '//evil.com/photos/a.jpg', `${photo}" onerror="x`, video,
  ])('not %s', (url) => expect(isOurPhoto(url, 'demo')).toBe(false));
  test('without an account only the built-in photos count', () => {
    expect(isOurPhoto(photo, undefined)).toBe(false);
    expect(isOurPhoto('/photos/peas.jpg', undefined)).toBe(true);
  });
  test('a video must be an mp4 of hers', () => {
    expect(isOurVideo(video, 'demo')).toBe(true);
    expect(isOurVideo(photo, 'demo')).toBe(false);
    expect(isOurVideo('https://example.com/a.mp4', 'demo')).toBe(false);
  });
});
