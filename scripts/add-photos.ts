// Puts the photos from photos.ts on the dishes and categories in MongoDB. Safe to run again.
// A dish that already has photos keeps them. A category picture is replaced.
//   npm run add-photos
import mongoose from 'mongoose';
import { categoryPhotos, productPhotos } from '../src/features/catalog/photos';
import { connectDb } from '../src/lib/db';
import { CategoryModel } from '../src/models/category';
import { ProductModel } from '../src/models/product';

async function main() {
  await connectDb();
  let dishes = 0;
  for (const [id, images] of Object.entries(productPhotos)) {
    const { modifiedCount } = await ProductModel.updateOne({ _id: id, 'images.0': { $exists: false } }, { $set: { images } });
    dishes += modifiedCount;
  }
  let categories = 0;
  for (const [id, image] of Object.entries(categoryPhotos)) {
    categories += (await CategoryModel.updateOne({ _id: id }, { $set: { image } })).modifiedCount;
  }
  console.log(`Photos added to ${dishes} dishes and ${categories} categories.`);
}

main().finally(() => mongoose.disconnect());
