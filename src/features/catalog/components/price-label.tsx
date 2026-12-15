import { useLocale, useTranslations } from 'next-intl';
import { formatPrice } from '@/lib/money';
import type { PriceSummary } from '../rules';
import type { Locale } from '../types';

export function PriceLabel({ summary }: { summary: PriceSummary }) {
  const t = useTranslations('Product');
  const locale = useLocale() as Locale;

  if (summary.kind === 'ask') return <span className="text-muted-foreground">{t('priceOnWhatsapp')}</span>;

  const price = formatPrice(summary.piastres, locale);
  return <span className="font-bold text-primary">{summary.kind === 'from' ? t('from', { price }) : price}</span>;
}
