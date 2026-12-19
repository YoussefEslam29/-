import { sampleCatalog } from '@/features/catalog/sample';
import type { Catalog } from '@/features/catalog/types';
import { deals as firstDeals } from '@/features/deals/data';
import type { Deal } from '@/features/deals/types';
import { connectDb } from '@/lib/db';
import { CategoryModel } from '@/models/category';
import { OfferModel } from '@/models/offer';
import { ProductModel } from '@/models/product';

const stored = <Item extends { id: string }>(items: Item[]) => items.map(({ id, ...rest }) => ({ _id: id, ...rest }));

/** Fills an empty database. A part that already has something in it is left alone. */
export async function seed({ categories, products }: Catalog = sampleCatalog, deals: Deal[] = firstDeals): Promise<string[]> {
  await connectDb();
  const done: string[] = [];
  if ((await ProductModel.countDocuments()) === 0 && (await CategoryModel.countDocuments()) === 0) {
    await CategoryModel.insertMany(stored(categories));
    await ProductModel.insertMany(stored(products));
    done.push(`${products.length} products`, `${categories.length} categories`);
  }
  if ((await OfferModel.countDocuments()) === 0) {
    await OfferModel.insertMany(stored(deals));
    done.push(`${deals.length} offers`);
  }
  return done;
}
