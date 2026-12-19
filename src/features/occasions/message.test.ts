import { expect, it } from 'vitest';
import { buildRequest } from './message';

const request = { occasion: 'birthday' as const, names: 'سارة وعمر', day: '2026-12-17', people: '20', budget: '500 جنيه', details: 'لونها بينك' };

it('writes the whole request in Arabic', () => {
  expect(buildRequest(request)).toBe(`أهلاً صناع السعادة 👋
عايز أطلب حاجة مخصوص:

المناسبة: عيد ميلاد
الأسامي: سارة وعمر
الميعاد: الخميس 17/12
عدد الأشخاص: 20
الميزانية: 500 جنيه
تفاصيل: لونها بينك`);
});

it('leaves out what was not filled in', () => {
  expect(buildRequest({ ...request, occasion: 'other', names: ' ', day: '', people: '', budget: '', details: '' })).toBe(`أهلاً صناع السعادة 👋
عايز أطلب حاجة مخصوص:

المناسبة: مناسبة تانية`);
});
