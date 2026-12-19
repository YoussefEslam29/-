import { betterAuth } from 'better-auth';
import { mongodbAdapter } from 'better-auth/adapters/mongodb';
import { username } from 'better-auth/plugins';
import type mongoose from 'mongoose';
import { connectDb } from './db';
import { phoneKey } from './input';

const DAY = 60 * 60 * 24;

function createAuth({ connection }: typeof mongoose) {
  return betterAuth({
    baseURL: process.env.BETTER_AUTH_URL || process.env.NEXT_PUBLIC_SITE_URL,
    secret: process.env.BETTER_AUTH_SECRET,
    // The same connection the menu uses.
    database: mongodbAdapter(connection.db!, { client: connection.getClient() }),
    telemetry: { enabled: false },
    // Accounts are made with `npm run staff`. Nobody can sign up.
    emailAndPassword: { enabled: true, disableSignUp: true, minPasswordLength: 8 },
    disabledPaths: ['/sign-in/email', '/sign-up/email', '/is-username-available', '/update-user', '/delete-user', '/change-email'],
    user: { additionalFields: { role: { type: 'string', required: true, defaultValue: 'owner', input: false } } },
    session: { expiresIn: 90 * DAY, updateAge: DAY },
    // Counted in the database, because the server's own memory does not last on Vercel.
    rateLimit: {
      enabled: true,
      storage: 'database',
      customRules: { '/sign-in/username': { window: 5 * 60, max: 5 } },
    },
    plugins: [
      username({ usernameNormalization: phoneKey, usernameValidator: (value) => phoneKey(value).length >= 8 }),
    ],
  });
}

export type Auth = ReturnType<typeof createAuth>;

const cache = globalThis as unknown as { sonaaAuth?: Auth };

export async function getAuth(): Promise<Auth> {
  const db = await connectDb();
  return (cache.sonaaAuth ??= createAuth(db));
}

/** What is still missing before anyone can sign in. The names only, never the values. */
export function missingForStaff(env: Record<string, string | undefined> = process.env): string[] {
  return [
    ...(env.CATALOG_SOURCE === 'sample' ? ['CATALOG_SOURCE'] : []),
    ...['MONGODB_URI', 'BETTER_AUTH_SECRET'].filter((name) => !env[name]),
  ];
}
