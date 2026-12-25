import type { NextConfig } from 'next';
import createNextIntlPlugin from 'next-intl/plugin';
import { siteAddressProblems } from './src/lib/launch-check';
import { securityHeaders } from './src/lib/security';

// The live site is built with its real address, or not at all.
const addressProblems = siteAddressProblems();
if (addressProblems.length > 0) {
  throw new Error([
    'The site address is not set right in Vercel (Settings → Environment Variables):',
    ...addressProblems.map((problem) => `- ${problem}`),
    'Fix it there, then redeploy.',
  ].join('\n'));
}

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  headers: () => [
    { source: '/:path*', headers: securityHeaders(process.env.NODE_ENV === 'development') },
    // Asks search engines not to list the site until she says yes to it being public.
    // Remove at launch, together with its test in e2e/browse.spec.ts.
    { source: '/:path*', headers: [{ key: 'X-Robots-Tag', value: 'noindex' }] },
  ],
  // Tailwind is compiled here. Without this rule the build passes but the site has no styles.
  turbopack: {
    rules: { '*.css': { loaders: ['@tailwindcss/turbopack'], as: '*.css' } },
  },
};

export default createNextIntlPlugin()(nextConfig);
