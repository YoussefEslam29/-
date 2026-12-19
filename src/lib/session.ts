import 'server-only';
import { getLocale } from 'next-intl/server';
import { headers } from 'next/headers';
import { cache } from 'react';
import { redirect } from '@/i18n/navigation';
import { getAuth, missingForStaff } from './auth';
import { allowed, type Role, type Staff } from './roles';

/** Who is signed in, or null. Read from the database once per request, so a removed account is out at once. */
export const getStaff = cache(async (): Promise<Staff | null> => {
  const requestHeaders = await headers();
  if (missingForStaff().length > 0) return null;

  const auth = await getAuth();
  // Not renewed here: a page cannot set the cookie. <KeepSignedIn /> does it.
  const session = await auth.api.getSession({ headers: requestHeaders, query: { disableRefresh: true } });
  if (!session) return null;
  const { id, name, role } = session.user;
  return role === 'owner' || role === 'manager' ? { id, name, role } : null;
});

/** For pages. Anyone else lands on the sign-in page, or on their own first screen. */
export async function requireStaff(role: Role = 'owner'): Promise<Staff> {
  const staff = await getStaff();
  if (!allowed(staff, role)) return redirect({ href: '/admin', locale: await getLocale() });
  return staff;
}
