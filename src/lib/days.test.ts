import { expect, test } from 'vitest';
import { addDays, dayLabel } from './days';

test('a day is written with its name, then day and month', () => {
  expect(dayLabel('2026-12-17', 'ar')).toBe('الخميس 17/12');
  expect(dayLabel('2026-12-17', 'en')).toBe('Thursday 17/12');
  expect(dayLabel('2027-01-02', 'ar')).toBe('السبت 2/1');
});

test('days are counted across months and years', () => {
  expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
  expect(addDays('2028-02-28', 2)).toBe('2028-03-01');
  expect(addDays('2026-12-17', 0)).toBe('2026-12-17');
  expect(addDays('2026-12-01', -1)).toBe('2026-11-30');
});
