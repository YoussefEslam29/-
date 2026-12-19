import { cacheLife, cacheTag } from 'next/cache';
import { catalogSourceName } from '@/features/catalog/source';
import { connectDb } from '@/lib/db';
import { ReviewModel } from '@/models/review';
import type { Review } from './types';

type RawReview = Omit<Review, 'id'> & { _id: string };

/** Every review, published or not. Straight from the database, for the dashboard. The sample menu has none: they are never made up. */
export async function loadReviews(): Promise<Review[]> {
  if (catalogSourceName(process.env) === 'sample') return [];
  await connectDb();
  const reviews = await ReviewModel.find().sort({ createdAt: -1, _id: 1 }).lean<RawReview[]>();
  return reviews.map(({ _id: id, name, text, image, agreed, published }) => ({
    id, name, agreed, published, ...(text ? { text } : {}), ...(image ? { image } : {}),
  }));
}

/** For the home page. Both answers must be yes. */
export async function getReviews(): Promise<Review[]> {
  'use cache';
  cacheLife('hours');
  cacheTag('reviews');
  return (await loadReviews()).filter(({ agreed, published }) => agreed && published);
}
