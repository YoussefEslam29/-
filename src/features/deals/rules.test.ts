import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { deals } from './data';
import { isReady, runningDeals } from './rules';
import type { Deal } from './types';

const ready: Deal = {
  id: 'bars', name: { ar: 'شوكولاتة' }, pricePiastres: 30000,
  contents: { ar: '10 قطع' }, image: '/bars.jpg', lastDay: '2026-12-31',
};

describe('runningDeals', () => {
  it('shows a deal through its last day and not after', () => {
    expect(runningDeals([ready], '2026-12-31')).toHaveLength(1);
    expect(runningDeals([ready], '2027-01-01')).toHaveLength(0);
  });

  it('keeps a deal waiting while anything the client needs is missing', () => {
    for (const missing of ['contents', 'image', 'lastDay'] as const) {
      expect(isReady({ ...ready, [missing]: undefined }), missing).toBe(false);
    }
  });
});

describe('her deals', () => {
  it('have sensible prices, dates and pictures', () => {
    expect(new Set(deals.map((deal) => deal.id)).size).toBe(deals.length);
    for (const deal of deals) {
      expect(Number.isInteger(deal.pricePiastres) && deal.pricePiastres >= 1000, deal.id).toBe(true);
      if (deal.oldPricePiastres) expect(deal.oldPricePiastres, deal.id).toBeGreaterThan(deal.pricePiastres);
      if (deal.lastDay) expect(deal.lastDay, deal.id).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      for (const src of [deal.image, deal.poster]) if (src) expect(existsSync(`public${src}`), src).toBe(true);
    }
  });
});
