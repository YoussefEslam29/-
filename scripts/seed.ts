// Copies the built-in menu and the first offers to MongoDB. Only into parts that are still empty, so it is safe to run again.
//   npm run seed
import mongoose from 'mongoose';
import { seed } from '../src/features/admin/seed';

async function main() {
  const done = await seed();
  console.log(done.length > 0 ? `Added ${done.join(', ')}.` : 'Everything already exists. Nothing was changed.');
}

main().finally(() => mongoose.disconnect());
