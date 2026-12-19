import { describe, expect, it } from 'vitest';
import type { CheckedLine } from './rules';
import { buildOrder } from './message';

const row = (ar: string, label: string, quantity: number, pricePiastres: number | null, state: CheckedLine['state'] = 'ok'): CheckedLine => ({
  line: { productId: ar, variantId: label, quantity, pricePiastres, name: { ar, en: 'English' }, label: { ar: label, en: 'English' } },
  state, name: { ar, en: 'English' }, label: { ar: label, en: 'English' }, pricePiastres, noticeDays: 0,
});
const client = { name: ' منى ', address: 'سموحة، شارع فوزي معاذ', day: '2026-12-17', payment: 'cash' as const, note: 'من غير شطة' };

describe('buildOrder', () => {
  it('writes the message agreed in the plan', () => {
    expect(buildOrder([row('بسلة وجزر', '1 كيلو', 2, 15000), row('كوسة متقورة', '1 كيلو', 1, null)], client)).toBe(`أهلاً صناع السعادة 👋
ممكن أطلب:
• 2 × بسلة وجزر (1 كيلو) — 300 ج.م
• 1 × كوسة متقورة (1 كيلو) — السعر على واتساب

الإجمالي: 300 ج.م + صنف لسه هيتحدد سعره
التوصيل: هيتحدد

الاسم: منى
العنوان: سموحة، شارع فوزي معاذ
الميعاد: الخميس 17/12
الدفع: كاش عند الاستلام
ملاحظة: من غير شطة`);
  });

  it('leaves out the lines that were not filled in', () => {
    const message = buildOrder([row('بسلة', 'كيلو', 1, 15000)], { ...client, day: '', note: '  ', payment: undefined });
    expect(message).not.toMatch(/الميعاد|ملاحظة|الدفع/);
    expect(message).toContain('الإجمالي: 150 ج.م\n');
  });

  it('says the total is still to come when no dish has a price, and counts several', () => {
    const asked = [row('بط', 'واحدة', 1, null), row('حمام', 'جوز', 1, null)];
    expect(buildOrder(asked, client)).toContain('الإجمالي: هيتحدد\n');
    expect(buildOrder([...asked, row('بسلة', 'كيلو', 1, 15000)], client)).toContain('الإجمالي: 150 ج.م + أصناف لسه هيتحدد سعرها\n');
  });

  it('writes InstaPay, and never lists a dish that cannot be ordered', () => {
    const message = buildOrder([row('بسلة', 'كيلو', 1, 15000), row('ملوخية', 'كيلو', 1, 9000, 'soldOut')], { ...client, payment: 'instapay' });
    expect(message).toContain('الدفع: إنستاباي');
    expect(message).not.toContain('ملوخية');
  });

  it('does not repeat a size that has no name', () => {
    expect(buildOrder([row('بسلة', '', 1, 15000)], client)).toContain('• 1 × بسلة — 150 ج.م');
  });
});
