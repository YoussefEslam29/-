// Puts a file made by `npm run backup` back. It stops if the database already has a menu.
//   npm run restore -- backups/2026-12-31T10-00.json
//   npm run restore -- backups/2026-12-31T10-00.json --replace     swaps what is there for the backup
// The site shows the change within an hour, or at once after a new deploy.
import { readFile } from 'node:fs/promises';
import mongoose from 'mongoose';
import { restore } from '../src/features/admin/backup';

async function main() {
  const [file] = process.argv.slice(2).filter((word) => !word.startsWith('--'));
  if (!file) throw new Error('Which file? For example: npm run restore -- backups/2026-12-31T10-00.json');
  console.log('Restored', await restore(await readFile(file, 'utf8'), process.argv.includes('--replace')));
}

main()
  .catch((error: Error) => { console.error(error.message); process.exitCode = 1; })
  .finally(() => mongoose.disconnect());
