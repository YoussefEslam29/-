import mongoose from 'mongoose';
import { sampleCatalog } from '../src/features/catalog/sample';
import { connectDb } from '../src/lib/db';
import { CategoryModel } from '../src/models/category';
import { ProductModel } from '../src/models/product';

async function main() {
  await connectDb();
  if ((await ProductModel.countDocuments()) > 0) {
    console.log('Products already exist. Nothing was changed.');
    return;
  }
  await CategoryModel.insertMany(sampleCatalog.categories.map(({ id, ...rest }) => ({ _id: id, ...rest })));
  await ProductModel.insertMany(sampleCatalog.products.map(({ id, ...rest }) => ({ _id: id, ...rest })));
  console.log(`Added ${sampleCatalog.products.length} products.`);
}

main().finally(() => mongoose.disconnect());
