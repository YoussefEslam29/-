import { connectDb } from '@/lib/db';
import { CategoryModel } from '@/models/category';
import { ProductModel } from '@/models/product';
import { toCategory, toProduct, type RawCategory, type RawProduct } from './mappers';
import type { Catalog } from './types';

export async function loadFromMongo(): Promise<Catalog> {
  await connectDb();
  const [categories, products] = await Promise.all([
    CategoryModel.find().lean(),
    // Oldest first. Without a sort MongoDB promises no order, so the menu could shuffle.
    ProductModel.find().sort({ createdAt: 1, _id: 1 }).lean(),
  ]);
  return {
    categories: (categories as unknown as RawCategory[]).map(toCategory),
    products: (products as unknown as RawProduct[]).map(toProduct),
  };
}
