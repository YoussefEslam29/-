'use client';

import { createContext, useContext, type ReactNode } from 'react';
import { site, whatsappUrl } from '@/lib/site';

const NumberContext = createContext(site.whatsapp);

/** Gives the number from the settings to the parts that run in the browser. */
export function WhatsappProvider({ number, children }: { number: string; children: ReactNode }) {
  return <NumberContext value={number}>{children}</NumberContext>;
}

export function useWhatsapp(): (message?: string) => string {
  const number = useContext(NumberContext);
  return (message) => whatsappUrl(number, message);
}
