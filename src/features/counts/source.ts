import { cacheLife, cacheTag } from 'next/cache';
import { catalogSourceName } from '@/features/catalog/source';
import { addDays } from '@/lib/days';
import { connectDb } from '@/lib/db';
import { CounterModel } from '@/models/counter';
import { orderedDishes, type DayCount, type Hit } from './rules';

const DAYS = 30;

/** The last 30 days, today included. */
export async function loadCounts(today: string): Promise<DayCount[]> {
  if (catalogSourceName(process.env) === 'sample') return [];
  await connectDb();
  return CounterModel.find({ day: { $gte: addDays(today, 1 - DAYS) } }, { _id: 0, day: 1, event: 1, product: 1, count: 1 }).lean<DayCount[]>();
}

async function cachedOrders(today: string): Promise<Record<string, number>> {
  'use cache';
  cacheLife('hours');
  cacheTag('counts');
  return orderedDishes(await loadCounts(today));
}

/** How often each dish was ordered lately. Without an answer the home page picks at random, as it does for a new kitchen. */
export async function getOrders(today: string): Promise<Record<string, number>> {
  return cachedOrders(today).catch(() => ({}));
}

export async function saveHits(day: string, hits: Hit[]): Promise<void> {
  if (hits.length === 0 || catalogSourceName(process.env) === 'sample') return;
  await connectDb();
  await CounterModel.bulkWrite(hits.map(({ event, product }) => ({
    updateOne: {
      filter: { _id: [day, event, product].filter(Boolean).join(':') },
      update: { $inc: { count: 1 }, $setOnInsert: { day, event, ...(product ? { product } : {}) } },
      upsert: true,
    },
  })));
}
