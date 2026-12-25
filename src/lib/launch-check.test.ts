import { describe, expect, test } from 'vitest';
import { siteAddressProblems } from './launch-check';

const live = { VERCEL_ENV: 'production' };
const address = 'https://sonaa-el-saada.vercel.app';

describe('siteAddressProblems', () => {
  test('local builds, the tests and previews are never stopped', () => {
    expect(siteAddressProblems({})).toEqual([]);
    expect(siteAddressProblems({ VERCEL_ENV: 'preview' })).toEqual([]);
    expect(siteAddressProblems({ VERCEL_ENV: 'development', NEXT_PUBLIC_SITE_URL: 'http://localhost:3000' })).toEqual([]);
  });

  test('the live site needs its address', () => {
    expect(siteAddressProblems(live)).toEqual(['NEXT_PUBLIC_SITE_URL is missing.']);
  });

  test.each(['http://localhost:3000', 'https://localhost:3000', 'http://127.0.0.1:3000', `http://sonaa-el-saada.vercel.app`])(
    '%s is not the live address',
    (value) => expect(siteAddressProblems({ ...live, NEXT_PUBLIC_SITE_URL: value })[0]).toMatch(/must be the real https/),
  );

  test('text that is not an address is refused', () => {
    expect(siteAddressProblems({ ...live, NEXT_PUBLIC_SITE_URL: 'sonaa-el-saada.vercel.app' })[0]).toMatch(/not an address/);
  });

  test('the address alone, with or without a slash at the end', () => {
    expect(siteAddressProblems({ ...live, NEXT_PUBLIC_SITE_URL: address })).toEqual([]);
    expect(siteAddressProblems({ ...live, NEXT_PUBLIC_SITE_URL: `${address}/` })).toEqual([]);
    expect(siteAddressProblems({ ...live, NEXT_PUBLIC_SITE_URL: `${address}/en` })[0]).toMatch(/address alone/);
  });

  test('sign-in may use the site address, or the same one written again', () => {
    expect(siteAddressProblems({ ...live, NEXT_PUBLIC_SITE_URL: address, BETTER_AUTH_URL: '' })).toEqual([]);
    expect(siteAddressProblems({ ...live, NEXT_PUBLIC_SITE_URL: address, BETTER_AUTH_URL: `${address}/` })).toEqual([]);
  });

  test('sign-in on another address is refused', () => {
    expect(siteAddressProblems({ ...live, NEXT_PUBLIC_SITE_URL: address, BETTER_AUTH_URL: 'http://localhost:3000' })[0])
      .toMatch(/^BETTER_AUTH_URL must be the real https/);
    expect(siteAddressProblems({ ...live, NEXT_PUBLIC_SITE_URL: 'https://sonaa.example', BETTER_AUTH_URL: address }))
      .toEqual(['BETTER_AUTH_URL and NEXT_PUBLIC_SITE_URL must be the same address.']);
  });

  test('every problem is listed at once', () => {
    expect(siteAddressProblems({ ...live, BETTER_AUTH_URL: 'http://localhost:3000' })).toHaveLength(2);
  });
});
