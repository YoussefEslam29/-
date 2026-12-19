export type Locale = 'ar' | 'en';

export type LocalizedText = { ar: string; en?: string };

export type Variant = { id: string; label: LocalizedText; pricePiastres: number | null };

export type Category = {
  id: string;
  name: LocalizedText;
  description?: LocalizedText;
  image?: string;
  order: number;
  hidden: boolean;
};

export type Product = {
  id: string;
  categoryId: string;
  name: LocalizedText;
  description?: LocalizedText;
  images: string[];
  variants: Variant[];
  noticeDays: number;
  soldOut: boolean;
  hidden: boolean;
  /** The day she cooked it, as 2026-12-31. It is "today's dish" on that day only. */
  todayOn?: string;
  /** One short mp4 on Cloudinary, shown on the dish page. */
  video?: string;
};

export type Catalog = { categories: Category[]; products: Product[] };
