import type { Product } from '@/features/catalog/types';
import type { Settings } from '@/features/settings/rules';

/** What `/api/cart` answers: the menu as it is this minute, for the dishes in the cart. */
export type CartCheck = {
  today: string;
  products: Product[];
  settings: Pick<Settings, 'whatsapp' | 'cash' | 'instapay' | 'awayUntil'>;
};
