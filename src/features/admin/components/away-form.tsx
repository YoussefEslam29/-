'use client';

import { useTranslations } from 'next-intl';
import { useState, type FormEvent } from 'react';
import { TextBox } from '@/components/site/form';
import { Button } from '@/components/ui/button';
import type { FieldError } from '../schemas';
import { setAway } from '../site-actions';
import { useAction } from './use-action';

/** `until` is how the day reads, `first` the earliest day she can choose. */
export function AwayForm({ until, first }: { until?: string; first: string }) {
  const t = useTranslations('Admin.awayPage');
  const problems = useTranslations('Admin.fields');
  const { busy, run, notice } = useAction();
  const [error, setError] = useState<FieldError>();

  function pause(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const day = String(new FormData(event.currentTarget).get('until'));
    if (!day) return setError('needed');
    run(() => setAway(day), { done: ({ fields }) => setError(fields?.until) });
  }

  return (
    <>
      {until ? (
        <div className="space-y-4 rounded-3xl border border-primary bg-card p-5">
          <p className="text-lg font-bold">{t('on', { date: until })}</p>
          <Button className="min-h-12 w-full text-base" disabled={busy} onClick={() => run(() => setAway(''))}>{t('stop')}</Button>
        </div>
      ) : (
        <form onSubmit={pause} className="space-y-4" noValidate>
          <TextBox label={t('until')} name="until" type="date" min={first} error={error && problems(error)} />
          <Button type="submit" className="min-h-12 w-full text-base" disabled={busy}>{t('start')}</Button>
        </form>
      )}
      {notice}
    </>
  );
}
