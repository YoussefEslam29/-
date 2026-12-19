'use client';

import { MessageCircle } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { useRef, useState } from 'react';
import { AreaBox, TextBox } from '@/components/site/form';
import { Button, buttonVariants } from '@/components/ui/button';
import type { Locale } from '@/features/catalog/types';
import { countHit } from '@/features/counts/send';
import { isAway } from '@/features/settings/rules';
import { dayLabel } from '@/lib/days';
import { phoneDisplay } from '@/lib/input';
import { whatsappUrl } from '@/lib/site';
import { cn } from '@/lib/utils';
import { buildOrder, LONG_LINK } from '../message';
import { canOrder, earliestDay, orderProblems, type CheckedLine, type Payment } from '../rules';
import { cartStore, useClient, useSent } from '../store';
import type { CartCheck } from '../types';

/** Without `check` the prices are not known yet, so the form can be filled but nothing can be sent. */
export function OrderForm({ rows, check }: { rows: CheckedLine[]; check?: CartCheck }) {
  const t = useTranslations('Cart');
  const locale = useLocale() as Locale;
  const client = useClient();
  const sent = useSent();
  const form = useRef<HTMLFormElement>(null);
  const [tried, setTried] = useState(false);
  const [copied, setCopied] = useState<'yes' | 'no' | null>(null);
  if (!client) return null;

  const today = check?.today ?? '';
  const earliest = check ? earliestDay(rows, today) : '';
  const problems = tried && check ? orderProblems(client, { today, earliest }) : {};

  const { cash = true, instapay = true } = check?.settings ?? {};
  const payments: Payment[] = [...(cash ? ['cash' as const] : []), ...(instapay ? ['instapay' as const] : [])];
  const payment = payments.find((way) => way === client.payment) ?? payments[0];

  const message = buildOrder(rows, { ...client, payment });
  const href = check && whatsappUrl(check.settings.whatsapp, message);
  const away = check && isAway(check.settings, today) ? check.settings.awayUntil : undefined;
  const blocked = !check ? t('checking') : away ? t('away', { day: dayLabel(away, locale) }) : rows.every(canOrder) ? null : t('removeFirst');

  /** Shows what is missing and takes the client to the first box that needs filling. */
  function complete(): boolean {
    setTried(true);
    if (!client || Object.keys(orderProblems(client, { today, earliest })).length === 0) return true;
    setTimeout(() => form.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus());
    return false;
  }

  async function copy() {
    if (!complete()) return;
    try {
      await navigator.clipboard.writeText(message);
      setCopied('yes');
    } catch {
      setCopied('no'); // the browsers inside some apps block it, so the text is shown to copy by hand
    }
  }

  return (
    <form ref={form} noValidate className="space-y-4" onSubmit={(event) => event.preventDefault()} onChange={() => setCopied(null)}>
      <TextBox label={t('name')} value={client.name} maxLength={80} autoComplete="name" error={problems.name && t('nameRequired')}
        onChange={(event) => cartStore.saveClient({ name: event.target.value })} />
      <AreaBox label={t('address')} hint={t('addressHint')} value={client.address} maxLength={300} rows={2} autoComplete="street-address" error={problems.address && t('addressRequired')}
        onChange={(event) => cartStore.saveClient({ address: event.target.value })} />
      <TextBox type="date" label={earliest > today ? t('day') : t('dayOptional')} value={client.day} min={earliest || undefined} className="w-full"
        hint={earliest > today ? t('dayHint', { day: dayLabel(earliest, locale) }) : undefined}
        error={problems.day && t(problems.day === 'early' ? 'dayEarly' : 'dayRequired', { day: dayLabel(earliest, locale) })}
        onChange={(event) => cartStore.saveClient({ day: event.target.value })} />
      {payments.length > 0 && (
        <fieldset>
          <legend className="mb-1 text-sm font-medium">{t('payment')}</legend>
          <div className="grid auto-cols-fr grid-flow-col gap-2">
            {payments.map((way) => (
              <label key={way}
                className="flex min-h-12 cursor-pointer items-center justify-center rounded-lg border bg-card px-3 text-center font-medium has-checked:border-primary has-checked:bg-primary has-checked:text-primary-foreground has-focus-visible:ring-3 has-focus-visible:ring-ring/50">
                <input type="radio" name="payment" className="sr-only" checked={way === payment} onChange={() => cartStore.saveClient({ payment: way })} />
                {t(way)}
              </label>
            ))}
          </div>
          {payment === 'instapay' && <p className="mt-1 text-sm text-muted-foreground">{t('instapayHint')}</p>}
        </fieldset>
      )}
      <AreaBox label={t('note')} value={client.note} maxLength={500} rows={2} onChange={(event) => cartStore.saveClient({ note: event.target.value })} />

      {sent && (
        <div className="space-y-3 rounded-2xl border border-primary bg-card p-4">
          <p className="font-bold">{t('sentTitle')}</p>
          <p>{t('sentText')}</p>
          <Button variant="outline" className="min-h-11" onClick={cartStore.empty}>{t('emptyCart')}</Button>
        </div>
      )}

      {blocked || !href ? (
        <>
          <p role="status" className="text-center font-medium">{blocked}</p>
          <Button disabled className="min-h-13 w-full text-base"><MessageCircle aria-hidden="true" />{t('send')}</Button>
        </>
      ) : (
        <div className="space-y-3">
          {href.length > LONG_LINK && <p className="rounded-2xl border border-offer p-3 font-medium">{t('long')}</p>}
          {/* A normal link, so no browser blocks it. */}
          <a href={href} className={cn(buttonVariants(), 'min-h-13 w-full text-base')}
            onClick={(event) => {
              if (!complete()) {
                event.preventDefault();
                return;
              }
              // Pressing twice is still one order.
              if (!sent) countHit({ event: 'send', products: rows.map(({ line }) => line.productId) });
              cartStore.markSent();
            }}>
            <MessageCircle aria-hidden="true" />{t('send')}
          </a>
          <p className="text-center text-sm text-muted-foreground">{t('sendHint')}</p>
          <p className="text-center text-sm">
            {t.rich('backup', {
              phone: () => <a href={`tel:+${check.settings.whatsapp}`} className="font-bold underline underline-offset-4"><bdi dir="ltr" className="whitespace-nowrap">{phoneDisplay(check.settings.whatsapp)}</bdi></a>,
            })}
          </p>
          <Button variant="outline" className="min-h-11 w-full" onClick={copy}>
            <span aria-live="polite">{copied === 'yes' ? t('copied') : t('copy')}</span>
          </Button>
          {copied === 'no' && <AreaBox label={t('copyByHand')} readOnly rows={10} dir="rtl" value={message} onFocus={(event) => event.target.select()} />}
        </div>
      )}
    </form>
  );
}
