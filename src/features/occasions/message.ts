// Always Arabic, like the order message: she is the one who reads it.
import { dayLabel } from '@/lib/days';

export const occasions = { birthday: 'عيد ميلاد', engagement: 'خطوبة', sebou: 'سبوع', other: 'مناسبة تانية' };
export type Occasion = keyof typeof occasions;
export type OccasionRequest = { occasion: Occasion; names: string; day: string; people: string; budget: string; details: string };

export function buildRequest({ occasion, names, day, people, budget, details }: OccasionRequest): string {
  const lines = [
    ['المناسبة', occasions[occasion]],
    ['الأسامي', names],
    ['الميعاد', day && dayLabel(day, 'ar')],
    ['عدد الأشخاص', people],
    ['الميزانية', budget],
    ['تفاصيل', details],
  ].flatMap(([title, value]) => (value.trim() ? [`${title}: ${value.trim()}`] : []));
  return ['أهلاً صناع السعادة 👋', 'عايز أطلب حاجة مخصوص:', '', ...lines].join('\n');
}
