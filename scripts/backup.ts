// Saves the menu, offers, reviews, settings and numbers to backups/<day>.json. Accounts are not in it.
// The free database has no backups of its own, so run this once a month and before big changes.
//   npm run backup
import { mkdir, writeFile } from 'node:fs/promises';
import mongoose from 'mongoose';
import { backup } from '../src/features/admin/backup';

async function main() {
  const { text, sizes } = await backup();
  if (sizes.products === 0) throw new Error('There are no products in the database, so there is nothing to save.');
  const file = `backups/${new Date().toISOString().slice(0, 16).replace(':', '-')}.json`;
  await mkdir('backups', { recursive: true });
  await writeFile(file, text);
  console.log(`Saved ${file}`, sizes);
}

main()
  .catch((error: Error) => { console.error(error.message); process.exitCode = 1; })
  .finally(() => mongoose.disconnect());
