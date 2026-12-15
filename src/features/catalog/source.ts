import { sampleCatalog } from './sample';
import type { Catalog } from './types';

export function catalogSourceName(env: Record<string, string | undefined>): 'sample' | 'mongo' {
  return env.CATALOG_SOURCE === 'sample' || !env.MONGODB_URI ? 'sample' : 'mongo';
}

export async function loadCatalog(): Promise<Catalog> {
  if (catalogSourceName(process.env) === 'sample') return sampleCatalog;
  const { loadFromMongo } = await import('./mongo-source');
  return loadFromMongo();
}
