'use client';

import { MessageCircle } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { useRef, useState, useSyncExternalStore } from 'react';
import { AreaBox, TextBox } from '@/components/site/form';
import { useAwayUntil, useWhatsapp } from '@/components/site/site-context';
import { buttonVariants } from '@/components/ui/button';
import { cairoDay } from '@/features/catalog/daily';
import type { Locale } from '@/features/catalog/types';
import { countHit } from '@/features/counts/send';
import { dayLabel } from '@/lib/days';
import { cn } from '@/lib/utils';
import { buildRequest, occasions, type Occasion, type OccasionRequest } from '../message';

const never = () => () => {};
const all = Object.keys(occasions) as Occasion[];

/** Nothing here is saved, on the phone or on the site. It only becomes a message. */
export function OccasionForm() {
  const t = useTranslations('Occasions');
  const locale = useLocale() as Locale;
  const whatsapp = useWhatsapp();
  const away = useAwayUntil();
  // The page is made once for everybody, so today's date comes from the phone.
  const today = useSyncExternalStore(never, () => cairoDay(new Date()), () => undefined);
  const form = useRef<HTMLFormElement>(null);
  const [tried, setTried] = useState(false);
  const [values, setValues] = useState<OccasionRequest>({ occasion: 'birthday', names: '', day: '', people: '', budget: '', details: '' });

  const set = (changes: Partial<OccasionRequest>) => setValues((before) => ({ ...before, ...changes }));
  // She can be asked during a holiday, for a day after it.
  const earliest = away && today && away > today ? away : today;
  const wrongDay = !values.day ? 'dayRequired' : earliest && values.day < earliest ? 'dayEarly' : null;

  return (
    <form ref={form} noValidate className="space-y-4" onSubmit={(event) => event.preventDefault()}>
      <fieldset>
        <legend className="mb-2 text-sm font-medium">{t('occasion')}</legend>
        <div className="flex flex-wrap gap-2">
          {all.map((occasion) => (
            <label key={occasion}
              className="flex min-h-11 cursor-pointer items-center rounded-full border bg-card px-4 font-medium has-checked:border-primary has-checked:bg-primary has-checked:text-primary-foreground has-focus-visible:ring-3 has-focus-visible:ring-ring/50">
              <input type="radio" name="occasion" className="sr-only" checked={values.occasion === occasion} onChange={() => set({ occasion })} />
              {t(`kinds.${occasion}`)}
            </label>
          ))}
        </div>
      </fieldset>
      <TextBox label={t('names')} value={values.names} maxLength={200} onChange={(event) => set({ names: event.target.value })} />
      <TextBox type="date" label={t('day')} value={values.day} min={earliest} className="w-full"
        error={tried && wrongDay ? t(wrongDay, { day: earliest ? dayLabel(earliest, locale) : '' }) : undefined}
        onChange={(event) => set({ day: event.target.value })} />
      <TextBox label={t('people')} value={values.people} maxLength={40} inputMode="numeric" onChange={(event) => set({ people: event.target.value })} />
      <TextBox label={t('budget')} value={values.budget} maxLength={40} onChange={(event) => set({ budget: event.target.value })} />
      <AreaBox label={t('details')} value={values.details} maxLength={800} rows={4} onChange={(event) => set({ details: event.target.value })} />
      <a href={whatsapp(buildRequest(values))} className={cn(buttonVariants(), 'min-h-13 w-full text-base')}
        onClick={(event) => {
          setTried(true);
          if (!wrongDay) {
            countHit({ event: 'occasion' });
            return;
          }
          event.preventDefault();
          setTimeout(() => form.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus());
        }}>
        <MessageCircle aria-hidden="true" />{t('send')}
      </a>
      <p className="text-center text-sm text-muted-foreground">{t('picture')}</p>
    </form>
  );
}
