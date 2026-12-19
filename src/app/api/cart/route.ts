import type { NextRequest } from 'next/server';
import type { CartCheck } from '@/features/cart/types';
import { cairoDay } from '@/features/catalog/daily';
import { getCatalog } from '@/features/catalog/queries';
import { visibleCatalog } from '@/features/catalog/rules';
import { loadCatalog } from '@/features/catalog/source';
import { getSettings, loadSettings } from '@/features/settings/queries';

const MOST_DISHES = 100;

/** Prices straight from the database, so an order never goes out with an old one. It gets dish ids only, nothing about the client. */
export async function GET(request: NextRequest) {
  const ids = new Set(request.nextUrl.searchParams.get('ids')?.split(',').slice(0, MOST_DISHES));

  // If the database is slow or down, the saved copy of the menu is better than no answer.
  const [catalog, settings] = await Promise.all([loadCatalog().catch(getCatalog), loadSettings().catch(getSettings)]).catch(() => []);
  if (!catalog || !settings) return Response.json({}, { status: 503 });

  const { whatsapp, cash, instapay, awayUntil } = settings;
  const check: CartCheck = {
    today: cairoDay(new Date()),
    products: visibleCatalog(catalog).products.filter((product) => ids.has(product.id)),
    settings: { whatsapp, cash, instapay, awayUntil },
  };
  return Response.json(check, { headers: { 'Cache-Control': 'no-store' } });
}
