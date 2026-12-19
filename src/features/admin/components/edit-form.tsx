'use client';

import { useTranslations } from 'next-intl';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { useRouter } from '@/i18n/navigation';
import type { ActionResult } from '../result';
import type { FieldError } from '../schemas';
import { useAction } from './use-action';

export type Form<T> = {
  values: T;
  set: (change: Partial<T> | ((now: T) => Partial<T>)) => void;
  /** What is wrong with a box, in words. `path` is like "variants.0.price". */
  error: (path: string) => string | undefined;
  /** Photos call it while they upload. */
  setWaiting: (waiting: boolean) => void;
};

type Props<T, D> = {
  initial: T;
  save: (values: T) => Promise<ActionResult<D>>;
  remove?: () => Promise<ActionResult>;
  /** Where to go after adding or deleting. Without it the form stays, with `added` in its place after adding. */
  back?: string;
  added?: (data: D | undefined, again: () => void) => ReactNode;
  children: (form: Form<T>) => ReactNode;
};

export function EditForm<T extends object, D = undefined>({ initial, save, remove, back, added, children }: Props<T, D>) {
  const t = useTranslations('Admin');
  const problems = useTranslations('Admin.fields');
  const router = useRouter();
  const { busy, run, notice } = useAction();
  const [values, setValues] = useState(initial);
  const [started, setStarted] = useState(initial);
  const [fields, setFields] = useState<Record<string, FieldError>>({});
  const [waiting, setWaiting] = useState(false);
  const [asking, setAsking] = useState(false);
  const [done, setDone] = useState<{ data?: D }>();
  const form = useRef<HTMLFormElement>(null);

  // Next.js keeps a form alive after leaving it. If the stored values changed meanwhile, for example a dish was hidden
  // from the list, the form must start from them and not put the old ones back.
  if (JSON.stringify(started) !== JSON.stringify(initial)) {
    setStarted(initial);
    setValues(initial);
  }

  // Takes her to the first box that needs fixing.
  useEffect(() => {
    if (Object.keys(fields).length > 0) form.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
  }, [fields]);

  function finish(result: ActionResult<D>) {
    setFields(result.fields ?? {});
    if (!result.success) return;
    if (result.message === 'added') setValues(initial); // ready for the next one
    if (result.message === 'added' && added) setDone({ data: result.data });
    else if (result.message !== 'saved' && back) router.push(back);
  }

  if (done && added) return <>{added(done.data, () => setDone(undefined))}{notice}</>;

  return (
    <form ref={form} className="space-y-5" noValidate
      onSubmit={(event) => { event.preventDefault(); run(() => save(values), { done: finish }); }}>
      {children({
        values,
        set: (change) => setValues((now) => ({ ...now, ...(typeof change === 'function' ? change(now) : change) })),
        error: (path) => fields[path] && problems(fields[path]),
        setWaiting,
      })}
      <Button type="submit" disabled={busy || waiting} className="min-h-12 w-full text-base">{busy ? t('saving') : t('save')}</Button>
      {remove && (asking ? (
        <div className="space-y-2 rounded-2xl border border-destructive p-4 text-center">
          <p className="font-medium">{t('sure')}</p>
          <div className="flex gap-2">
            <Button type="button" variant="destructive" disabled={busy} className="min-h-11 flex-1"
              onClick={() => run(remove, { done: ({ success }) => { if (success && back) router.push(back); } })}>{t('yesDelete')}</Button>
            <Button type="button" variant="outline" className="min-h-11 flex-1" onClick={() => setAsking(false)}>{t('no')}</Button>
          </div>
        </div>
      ) : (
        <Button type="button" variant="destructive" className="min-h-11 w-full" onClick={() => setAsking(true)}>{t('delete')}</Button>
      ))}
      {notice}
    </form>
  );
}
