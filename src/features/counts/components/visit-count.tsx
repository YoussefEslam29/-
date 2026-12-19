'use client';

import { useEffect } from 'react';
import { countHit } from '../send';

const KEY = 'sonaa-visit';

/** One visit per open tab, however many pages are opened in it. The mark holds no id and goes away with the tab. */
export function VisitCount() {
  useEffect(() => {
    try {
      if (sessionStorage.getItem(KEY)) return;
      sessionStorage.setItem(KEY, '1');
    } catch {
      return; // the browser refuses to remember, so every page would count as a visit
    }
    countHit({ event: 'visit' });
  }, []);

  return null;
}
