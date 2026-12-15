import type { Category, LocalizedText, Product } from './types';

type RawText = { ar: string; en?: string | null };

export type RawCategory = {
  _id: string; name: RawText; description?: RawText | null; image?: string | null;
  order?: number; hidden?: boolean;
};

export type RawProduct = {
  _id: string; categoryId: string; name: RawText; description?: RawText | null;
  images?: string[]; variants?: { id: string; label: RawText; pricePiastres?: number | null }[];
  noticeDays?: number; soldOut?: boolean; hidden?: boolean;
};

const toText = (raw: RawText): LocalizedText => (raw.en ? { ar: raw.ar, en: raw.en } : { ar: raw.ar });

export function toCategory(raw: RawCategory): Category {
  return {
    id: raw._id,
    name: toText(raw.name),
    ...(raw.description ? { description: toText(raw.description) } : {}),
    ...(raw.image ? { image: raw.image } : {}),
    order: raw.order ?? 0,
    hidden: raw.hidden ?? false,
  };
}

export function toProduct(raw: RawProduct): Product {
  return {
    id: raw._id,
    categoryId: raw.categoryId,
    name: toText(raw.name),
    ...(raw.description ? { description: toText(raw.description) } : {}),
    images: [...(raw.images ?? [])],
    variants: (raw.variants ?? []).map((variant) => ({
      id: variant.id,
      label: toText(variant.label),
      pricePiastres: variant.pricePiastres ?? null,
    })),
    noticeDays: raw.noticeDays ?? 0,
    soldOut: raw.soldOut ?? false,
    hidden: raw.hidden ?? false,
  };
}
