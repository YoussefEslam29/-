import 'server-only';
import { z } from 'zod';
import { allowed, type Role } from '@/lib/roles';
import { getStaff } from '@/lib/session';
import { fail, type ActionResult } from './result';

/** Every admin action goes through here. Hiding a page is not protection: anyone can send the same request. */
export async function staffAction<T>(role: Role, work: () => Promise<ActionResult<T>>): Promise<ActionResult<T>> {
  try {
    const staff = await getStaff();
    if (!staff) return fail('signIn');
    if (!allowed(staff, role)) return fail('notAllowed');
    return await work();
  } catch (error) {
    console.error(error);
    return fail('failed');
  }
}

/** An id that came from the browser. A made-up object would otherwise be read as a database query. */
export const idOf = (value: unknown): string => z.string().min(1).max(60).parse(value);
export const flagOf = (value: unknown): boolean => z.boolean().parse(value);

/** Saves what is filled in and removes what was emptied. */
export function changes(value: Record<string, unknown>) {
  const entries = Object.entries(value);
  const empty = entries.filter(([, item]) => item === undefined).map(([key]) => [key, 1]);
  return {
    $set: Object.fromEntries(entries.filter(([, item]) => item !== undefined)),
    ...(empty.length > 0 ? { $unset: Object.fromEntries(empty) } : {}),
  };
}
