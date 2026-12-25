// Stops the build of the live site when its address is wrong.
// NEXT_PUBLIC_SITE_URL is written into every page when the site is built. Without it, shared links,
// the sitemap and sign-in would all point to localhost, and only a new build fixes that.

type Env = Record<string, string | undefined>;

/** Vercel sets VERCEL_ENV while it builds. Only the live site is checked: not previews, local builds or the tests. */
const isLiveBuild = (env: Env) => env.VERCEL_ENV === 'production';

function addressProblem(name: string, value: string | undefined): string | undefined {
  if (!value) return `${name} is missing.`;
  if (!URL.canParse(value)) return `${name} is not an address: ${value}`;
  const { protocol, hostname, pathname, search, hash } = new URL(value);
  if (protocol !== 'https:' || hostname === 'localhost' || hostname === '127.0.0.1') {
    return `${name} must be the real https:// address of the site, not ${value}`;
  }
  if (pathname !== '/' || search || hash) return `${name} must be the address alone, without a page after it: ${value}`;
  return undefined;
}

const origin = (value: string) => new URL(value).origin;

/** What is wrong with the site's address, or an empty list. Addresses are public, so the message may show them. */
export function siteAddressProblems(env: Env = process.env): string[] {
  if (!isLiveBuild(env)) return [];

  const site = addressProblem('NEXT_PUBLIC_SITE_URL', env.NEXT_PUBLIC_SITE_URL);
  // Sign-in falls back to the site's address, so BETTER_AUTH_URL may be left out. If it is set, it must be the same.
  const auth = env.BETTER_AUTH_URL ? addressProblem('BETTER_AUTH_URL', env.BETTER_AUTH_URL) : undefined;
  const problems = [site, auth].filter((problem) => problem !== undefined);

  if (problems.length === 0 && env.BETTER_AUTH_URL && origin(env.BETTER_AUTH_URL) !== origin(env.NEXT_PUBLIC_SITE_URL!)) {
    problems.push('BETTER_AUTH_URL and NEXT_PUBLIC_SITE_URL must be the same address.');
  }
  return problems;
}
