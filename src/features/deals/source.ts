import { cacheLife, cacheTag } from 'next/cache';
import { toDeal, type RawDeal } from '@/features/catalog/mappers';
import { catalogSourceName } from '@/features/catalog/source';
import { connectDb } from '@/lib/db';
import { OfferModel } from '@/models/offer';
import { deals } from './data';
import type { Deal } from './types';

/** Every deal, running or not. Straight from the database, for the dashboard. */
export async function loadDeals(): Promise<Deal[]> {
  if (catalogSourceName(process.env) === 'sample') return deals;
  await connectDb();
  return (await OfferModel.find().sort({ createdAt: -1, _id: 1 }).lean<RawDeal[]>()).map(toDeal);
}

export async function getDeals(): Promise<Deal[]> {
  'use cache';
  cacheLife('hours');
  cacheTag('offers');
  return loadDeals();
}
