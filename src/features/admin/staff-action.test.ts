import { beforeEach, expect, test, vi } from 'vitest';
import type { Staff } from '@/lib/roles';
import { ok } from './result';

// Only who is signed in is made up. The checks themselves are the real ones.
const state = vi.hoisted(() => ({ staff: null as Staff | null }));
vi.mock('server-only', () => ({}));
vi.mock('@/lib/session', () => ({ getStaff: async () => state.staff }));
const { changes, idOf, staffAction } = await import('./staff-action');

const as = (role: 'owner' | 'manager') => ({ id: '1', name: 'x', role });
beforeEach(() => { state.staff = null; });

test('a signed-out visitor is refused, and the work never starts', async () => {
  const work = vi.fn(async () => ok());
  expect(await staffAction('owner', work)).toMatchObject({ success: false, message: 'signIn' });
  expect(work).not.toHaveBeenCalled();
});

test('she cannot do what is only for the manager', async () => {
  state.staff = as('owner');
  expect(await staffAction('manager', async () => ok())).toMatchObject({ success: false, message: 'notAllowed' });
  expect(await staffAction('owner', async () => ok())).toMatchObject({ success: true });
});

test('a failure says so instead of breaking the page', async () => {
  state.staff = as('manager');
  const log = vi.spyOn(console, 'error').mockImplementation(() => {});
  expect(await staffAction('manager', async () => { throw new Error('database'); })).toMatchObject({ success: false, message: 'failed' });
  expect(log).toHaveBeenCalled();
  log.mockRestore();
});

test('an id must be plain text, so it can never be a database query', () => {
  expect(idOf('peas')).toBe('peas');
  expect(() => idOf({ $ne: null })).toThrow();
  expect(() => idOf('')).toThrow();
});

test('an emptied box is removed from what is stored', () => {
  expect(changes({ name: 'x', video: undefined })).toEqual({ $set: { name: 'x' }, $unset: { video: 1 } });
  expect(changes({ name: 'x' })).toEqual({ $set: { name: 'x' } });
});
