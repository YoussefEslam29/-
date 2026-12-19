import { cairoDay } from '@/features/catalog/daily';
import { getCatalog } from '@/features/catalog/queries';
import { parseHit } from '@/features/counts/rules';
import { saveHits } from '@/features/counts/source';

const MOST_CHARACTERS = 5000;

/** Adds 1 to a number. No address, no browser and no cookie is read or kept. The answer is always the same. */
export async function POST(request: Request) {
  const from = request.headers.get('sec-fetch-site');
  if (!from || from === 'same-origin') {
    try {
      const body = await request.text();
      const { products } = await getCatalog();
      const hits = body.length > MOST_CHARACTERS ? [] : parseHit(body, new Set(products.map(({ id }) => id)));
      await saveHits(cairoDay(new Date()), hits);
    } catch {
      // A lost count is fine. The client is on the way to WhatsApp.
    }
  }
  return new Response(null, { status: 204 });
}
