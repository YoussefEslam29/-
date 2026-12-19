import mongoose from 'mongoose';
import { connectDb } from '@/lib/db';

/** Everything the site shows, and its numbers. Accounts and passwords are left out on purpose. */
const PARTS = ['categories', 'products', 'offers', 'reviews', 'settings', 'counters'];
const { EJSON } = mongoose.mongo.BSON;

type Saved = Record<string, { _id: string }[]>;

const collection = async (name: string) => (await connectDb()).connection.db!.collection<{ _id: string }>(name);

/** As text. Dates keep their type, which plain JSON would lose. */
export async function backup(): Promise<{ text: string; sizes: Record<string, number> }> {
  const saved: Saved = {};
  for (const part of PARTS) saved[part] = await (await collection(part)).find().toArray();
  return { text: EJSON.stringify(saved, undefined, 2), sizes: Object.fromEntries(PARTS.map((part) => [part, saved[part].length])) };
}

/** Puts a backup back. It never mixes with a menu that is already there: that one has to be replaced whole, and only when asked. */
export async function restore(text: string, replace: boolean): Promise<Record<string, number>> {
  const saved = EJSON.parse(text) as Saved;
  if (!PARTS.every((part) => Array.isArray(saved?.[part]))) throw new Error('This file is not a backup of the site.');
  if (saved.products.length === 0) throw new Error('This backup has no products in it, so nothing was changed.');

  const filled = [];
  for (const part of PARTS) if ((await (await collection(part)).countDocuments()) > 0) filled.push(part);
  if (filled.length > 0 && !replace) throw new Error(`The database is not empty (${filled.join(', ')}). Nothing was changed. Add --replace to swap it for the backup.`);

  // All or nothing: if one part fails, the old menu is still there.
  await mongoose.connection.transaction(async (session) => {
    for (const part of PARTS) {
      const target = await collection(part);
      await target.deleteMany({}, { session });
      if (saved[part].length > 0) await target.insertMany(saved[part], { session });
    }
  });
  return Object.fromEntries(PARTS.map((part) => [part, saved[part].length]));
}
