'use client';

import { useCallback, useEffect, useState } from 'react';
import type { CartCheck } from './types';

type State = { check?: CartCheck; failed: boolean };

/** Asks for today's prices when the cart opens, when the client comes back to it, and when a dish from another tab appears. */
export function useCheck(ids: string[]): State & { retry: () => void } {
  const [state, setState] = useState<State>({ failed: false });
  const asked = [...new Set(ids)].sort().join(',');

  const load = useCallback(async (signal?: AbortSignal) => {
    if (!asked) return;
    try {
      const answer = await fetch(`/api/cart?ids=${encodeURIComponent(asked)}`, { signal });
      if (!answer.ok) throw new Error(String(answer.status));
      const check: CartCheck = await answer.json();
      setState({ check, failed: false });
    } catch {
      if (!signal?.aborted) setState((before) => ({ ...before, failed: true }));
    }
  }, [asked]);

  useEffect(() => {
    const stop = new AbortController();
    // Only the answer changes the state, and it comes later.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load(stop.signal);
    const back = () => { if (document.visibilityState === 'visible') load(stop.signal); };
    document.addEventListener('visibilitychange', back);
    return () => {
      stop.abort();
      document.removeEventListener('visibilitychange', back);
    };
  }, [load]);

  return { ...state, retry: () => load() };
}
