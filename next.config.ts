import type { NextConfig } from 'next';
import createNextIntlPlugin from 'next-intl/plugin';

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  // Asks search engines not to list the site until she says yes to it being public.
  // Remove at launch, together with its test in e2e/browse.spec.ts.
  headers: () => [{ source: '/:path*', headers: [{ key: 'X-Robots-Tag', value: 'noindex' }] }],
  // Tailwind is compiled here. Without this rule the build passes but the site has no styles.
  turbopack: {
    rules: { '*.css': { loaders: ['@tailwindcss/turbopack'], as: '*.css' } },
  },
};

export default createNextIntlPlugin()(nextConfig);
