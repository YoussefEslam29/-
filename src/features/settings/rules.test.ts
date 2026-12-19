import { expect, test } from 'vitest';
import { defaultSettings, isAway, toSettings } from './rules';

test('a holiday ends at the start of the return date', () => {
  expect(isAway({ awayUntil: '2026-12-25' }, '2026-12-24')).toBe(true);
  expect(isAway({ awayUntil: '2026-12-25' }, '2026-12-25')).toBe(false);
  expect(isAway({ awayUntil: '2026-12-25' }, '2026-12-26')).toBe(false);
  expect(isAway({}, '2026-12-24')).toBe(false);
});

test('nothing saved yet means the built-in details', () => {
  expect(toSettings(null)).toEqual(defaultSettings);
  expect(defaultSettings.whatsapp).toBe('201210582937');
});

test('saved details win, and an empty group link stays empty', () => {
  const saved = toSettings({ whatsapp: '201000000000', group: '', instapay: false, delivery: { ar: 'توصيل' }, awayUntil: null });
  expect(saved).toMatchObject({ whatsapp: '201000000000', group: '', cash: true, instapay: false, delivery: { ar: 'توصيل' } });
  expect(saved.awayUntil).toBeUndefined();
});
