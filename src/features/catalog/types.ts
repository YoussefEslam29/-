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
};

export type Catalog = { categories: Category[]; products: Product[] };
