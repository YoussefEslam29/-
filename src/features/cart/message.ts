// The message she receives. It is always Arabic, whatever language the client reads the site in,
// so these words stay here and not in the messages files. The agreed shape is in Plans/idea.md, 5.3.
import { dayLabel } from '@/lib/days';
import { formatPrice } from '@/lib/money';
import { canOrder, sumUp, type CheckedLine, type Client } from './rules';

/** Past this many characters some phones cut the link, so the page suggests copying the order. */
export const LONG_LINK = 6000;

const payments = { cash: 'كاش عند الاستلام', instapay: 'إنستاباي' };

export function buildOrder(rows: CheckedLine[], client: Client): string {
  const { piastres, unpriced } = sumUp(rows);
  const later = unpriced > 1 ? 'أصناف لسه هيتحدد سعرها' : 'صنف لسه هيتحدد سعره';
  const total = piastres === 0 && unpriced > 0 ? 'هيتحدد' : formatPrice(piastres, 'ar') + (unpriced ? ` + ${later}` : '');

  const details = [
    ['الاسم', client.name],
    ['العنوان', client.address],
    ['الميعاد', client.day && dayLabel(client.day, 'ar')],
    ['الدفع', client.payment && payments[client.payment]],
    ['ملاحظة', client.note],
  ].flatMap(([title, value]) => (value?.trim() ? [`${title}: ${value.trim()}`] : []));

  return [
    'أهلاً صناع السعادة 👋',
    'ممكن أطلب:',
    ...rows.filter(canOrder).map(({ line, name, label, pricePiastres }) => {
      const size = label.ar ? ` (${label.ar})` : '';
      const price = pricePiastres === null ? 'السعر على واتساب' : formatPrice(pricePiastres * line.quantity, 'ar');
      return `• ${line.quantity} × ${name.ar}${size} — ${price}`;
    }),
    '',
    `الإجمالي: ${total}`,
    'التوصيل: هيتحدد',
    '',
    ...details,
  ].join('\n');
}
