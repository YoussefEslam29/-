import type { LocalizedText } from '@/features/catalog/types';
import { site } from '@/lib/site';

export type Settings = {
  /** Digits with the country code, the way wa.me wants it. */
  whatsapp: string;
  /** Her WhatsApp group. Empty hides the card. */
  group: string;
  cash: boolean;
  instapay: boolean;
  /** Texts she can change. Without one, the site uses its own words. */
  tagline?: LocalizedText;
  story?: LocalizedText;
  delivery?: LocalizedText;
  /** The day she is back, as 2026-12-31. */
  awayUntil?: string;
};

/** Used until something is saved, and when the database cannot be reached, so an order can always be sent. */
export const defaultSettings: Settings = { whatsapp: site.whatsapp, group: site.group, cash: true, instapay: true };

export type RawSettings = { [Key in keyof Settings]?: Settings[Key] | null };

export function toSettings(raw: RawSettings | null): Settings {
  const text = (value: LocalizedText | null | undefined) =>
    value?.ar ? (value.en ? { ar: value.ar, en: value.en } : { ar: value.ar }) : undefined;
  const texts = { tagline: text(raw?.tagline), story: text(raw?.story), delivery: text(raw?.delivery) };

  return {
    whatsapp: raw?.whatsapp || defaultSettings.whatsapp,
    group: raw?.group ?? defaultSettings.group,
    cash: raw?.cash ?? true,
    instapay: raw?.instapay ?? true,
    ...Object.fromEntries(Object.entries(texts).filter(([, value]) => value)),
    ...(raw?.awayUntil ? { awayUntil: raw.awayUntil } : {}),
  };
}

/** Orders open again at the start of the return date. */
export function isAway({ awayUntil }: Pick<Settings, 'awayUntil'>, today: string): boolean {
  return Boolean(awayUntil && today < awayUntil);
}
