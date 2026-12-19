import { getAuth } from '@/lib/auth';
import { connectDb } from '@/lib/db';
import { phoneKey } from '@/lib/input';
import type { Role } from '@/lib/roles';

export type NewStaff = { phone: string; name: string; role: Role; password: string };

/** Makes an account, or gives an existing one a new password and signs it out everywhere. Used by `npm run staff`. */
export async function saveStaff({ phone, name, role, password }: NewStaff): Promise<'added' | 'changed'> {
  const username = phoneKey(phone);
  if (username.length < 8) throw new Error('This is not a phone number.');
  if (password.length < 8) throw new Error('The password needs 8 characters or more.');

  const { connection } = await connectDb();
  await connection.collection('user').createIndex({ username: 1 }, { unique: true });
  await connection.collection('rateLimit').createIndex({ key: 1 }, { unique: true });

  const { adapter, internalAdapter, password: passwords } = await (await getAuth()).$context;
  const hash = await passwords.hash(password);
  const existing = await adapter.findOne<{ id: string }>({ model: 'user', where: [{ field: 'username', value: username }] });

  if (existing) {
    await internalAdapter.updateUser(existing.id, { name, role });
    await internalAdapter.updatePassword(existing.id, hash);
    await internalAdapter.deleteUserSessions(existing.id);
    return 'changed';
  }

  // The library asks for an email. Nothing is ever sent to this one, and .invalid can never be a real address.
  const user = await internalAdapter.createUser({
    email: `${username}@staff.invalid`, emailVerified: true, name, username, displayUsername: username, role,
  }, { method: 'email-password' });
  await internalAdapter.linkAccount({ userId: user.id, providerId: 'credential', accountId: user.id, password: hash });
  return 'added';
}
