import type { LocalizedText } from '@/features/catalog/types';

export type Deal = {
  id: string;
  name: LocalizedText;
  pricePiastres: number;
  /** Only if she really sold it at this price before. */
  oldPricePiastres?: number;
  /** What the client gets, with the weight or the count. */
  contents?: LocalizedText;
  /** A real photo without writing on it. */
  image?: string;
  /** Her own poster, shown when the deal is opened. */
  poster?: string;
  /** The first day it can be ordered. Without one it starts at once. */
  firstDay?: string;
  /** The last day it can be ordered, Cairo time, as 2026-12-31. */
  lastDay?: string;
  hidden?: boolean;
};

export type ReadyDeal = Deal & Required<Pick<Deal, 'contents' | 'image' | 'lastDay'>>;
