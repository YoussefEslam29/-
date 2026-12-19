'use client';

import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { site, whatsappUrl } from '@/lib/site';

type SiteInfo = { whatsapp: string; awayUntil?: string };

const SiteContext = createContext<SiteInfo>({ whatsapp: site.whatsapp });

/** Gives the number from the settings, and her holiday while it lasts, to the parts that run in the browser. */
export function SiteProvider({ whatsapp, awayUntil, children }: SiteInfo & { children: ReactNode }) {
  const info = useMemo(() => ({ whatsapp, awayUntil }), [whatsapp, awayUntil]);
  return <SiteContext value={info}>{children}</SiteContext>;
}

export function useWhatsapp(): (message?: string) => string {
  const { whatsapp } = useContext(SiteContext);
  return (message) => whatsappUrl(whatsapp, message);
}

/** The day she is back, while she is on holiday. No order button works until then. */
export function useAwayUntil(): string | undefined {
  return useContext(SiteContext).awayUntil;
}
