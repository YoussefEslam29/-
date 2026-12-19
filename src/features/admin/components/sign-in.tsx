'use client';

import { useTranslations } from 'next-intl';
import { useState, type FormEvent } from 'react';
import { CheckBox, TextBox } from '@/components/site/form';
import { Button } from '@/components/ui/button';
import { useRouter } from '@/i18n/navigation';

export function SignIn() {
  const t = useTranslations('Admin.signIn');
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [visible, setVisible] = useState(false);
  const [problem, setProblem] = useState<'wrong' | 'tooMany' | 'failed'>();

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setBusy(true);
    setProblem(undefined);
    // Through this road, not a Server Action: only here are the tries counted.
    const response = await fetch('/api/auth/sign-in/username', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ username: form.get('username'), password: form.get('password') }),
    }).catch(() => null);
    if (response?.ok) return router.refresh();
    setBusy(false);
    setProblem(response?.status === 429 ? 'tooMany' : response && response.status < 500 ? 'wrong' : 'failed');
  }

  return (
    <form onSubmit={submit} className="mx-auto max-w-sm space-y-4 py-6">
      <h1 className="font-heading text-3xl font-bold">{t('title')}</h1>
      <TextBox label={t('phone')} name="username" type="tel" autoComplete="username" dir="ltr" required />
      <TextBox label={t('password')} name="password" type={visible ? 'text' : 'password'} autoComplete="current-password" dir="ltr" required />
      <CheckBox label={t('show')} checked={visible} onChange={(event) => setVisible(event.target.checked)} />
      <p role="alert" className="font-medium text-destructive empty:hidden">{problem && t(problem)}</p>
      <Button type="submit" disabled={busy} className="min-h-12 w-full text-base">{t('button')}</Button>
    </form>
  );
}
