import { useLocale, useTranslations } from 'next-intl';
import { text } from '../rules';
import type { Locale, Variant } from '../types';
import { PriceLabel } from './price-label';

export function VariantList({ variants }: { variants: Variant[] }) {
  const t = useTranslations('Product');
  const locale = useLocale() as Locale;

  return (
    <section>
      <h2 className="font-heading text-xl font-bold">{t('sizes')}</h2>
      <ul>
        {variants.map((variant) => (
          <li key={variant.id} className="flex justify-between gap-4 border-b py-3 last:border-b-0">
            <span>{text(variant.label, locale)}</span>
            <PriceLabel summary={variant.pricePiastres === null
              ? { kind: 'ask' }
              : { kind: 'exact', piastres: variant.pricePiastres }} />
          </li>
        ))}
      </ul>
    </section>
  );
}
