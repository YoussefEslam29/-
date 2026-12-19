'use client';

import { useTranslations } from 'next-intl';
import { useEffect, useState, useTransition, type ReactNode } from 'react';
import { Notice } from '@/components/site/notice';
import { fail, type ActionResult } from '../result';

const SHOW_MS = 4000;

/** Runs a Server Action, says what came of it, and treats a lost connection as a failure instead of breaking the page. */
export function useAction() {
  const t = useTranslations('Admin.notices');
  const [busy, start] = useTransition();
  const [result, setResult] = useState<ActionResult<unknown> | null>(null);

  useEffect(() => {
    if (!result?.success) return;
    const timer = setTimeout(() => setResult(null), SHOW_MS);
    return () => clearTimeout(timer);
  }, [result]);

  function run<T>(work: () => Promise<ActionResult<T>>, options: { before?: () => void; done?: (result: ActionResult<T>) => void } = {}) {
    start(async () => {
      options.before?.();
      const next = await work().catch(() => fail('failed'));
      start(() => {
        setResult(next);
        options.done?.(next);
      });
    });
  }

  const notice: ReactNode = <Notice bad={result ? !result.success : false}>{result && t(result.message)}</Notice>;
  return { busy, run, notice };
}
