// Starts the built site for the browser tests, on a throwaway database that disappears afterwards.
// The real database is never touched: everything below is set here and wins over .env.local.
//   npx tsx e2e/server.ts             builds first
//   npx tsx e2e/server.ts --no-build  uses the build that is there
import { spawn } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import { MongoMemoryReplSet } from 'mongodb-memory-server-core';
import { cairoDay } from '../src/features/catalog/daily';
import type { Deal } from '../src/features/deals/types';
import { PORT, RUN_FILE, type Run } from './run';

const deals: Deal[] = [
  {
    id: 'test-deal', name: { ar: 'عرض التجربة', en: 'Test deal' }, pricePiastres: 10000, oldPricePiastres: 12000,
    contents: { ar: '3 أكياس، الكيس نص كيلو', en: '3 bags, 500 g each' },
    image: '/photos/peas.jpg', poster: '/photos/deals/five-bags-poster.jpg', lastDay: '2099-12-31',
  },
  {
    id: 'old-deal', name: { ar: 'عرض قديم', en: 'Old deal' }, pricePiastres: 10000,
    contents: { ar: 'كيس', en: 'One bag' }, image: '/photos/peas.jpg', lastDay: '2020-01-01',
  },
];

const next = (...args: string[]) => spawn(process.execPath, ['node_modules/next/dist/bin/next', ...args], { stdio: 'inherit' });

async function main() {
  const database = await MongoMemoryReplSet.create({ binary: { version: '8.2.6' }, replSet: { count: 1 } });
  const address = `http://localhost:${PORT}`;
  Object.assign(process.env, {
    MONGODB_URI: database.getUri('sonaa-test'),
    CATALOG_SOURCE: '',
    NEXT_PUBLIC_SITE_URL: address,
    BETTER_AUTH_URL: address,
    BETTER_AUTH_SECRET: randomBytes(32).toString('hex'),
    // Not a real account. The tests answer in its place.
    CLOUDINARY_CLOUD_NAME: 'test-cloud', CLOUDINARY_API_KEY: 'test-key', CLOUDINARY_API_SECRET: 'test-secret',
  });

  // Imported here and not above, so they see the settings.
  const { seed } = await import('../src/features/admin/seed');
  const { saveHits } = await import('../src/features/counts/source');
  const { CounterModel } = await import('../src/models/counter');
  const { ProductModel } = await import('../src/models/product');
  const { saveStaff } = await import('../src/features/admin/staff');
  const password = () => randomBytes(12).toString('hex');
  const run: Run = { owner: { phone: '01000000001', password: password() }, manager: { phone: '01000000002', password: password() } };
  await seed(undefined, deals);
  // Enough orders for one dish to be called the most ordered.
  await saveHits(cairoDay(new Date()), [{ event: 'order', product: 'peppers' }]);
  await CounterModel.updateMany({}, { count: 5 });
  await ProductModel.updateOne({ _id: 'roqaq' }, { video: 'https://res.cloudinary.com/test-cloud/video/upload/v1/sonaa/roqaq.mp4' });
  await saveStaff({ ...run.owner, name: 'منى', role: 'owner' });
  await saveStaff({ ...run.manager, name: 'يوسف', role: 'manager' });
  await mkdir('e2e/.auth', { recursive: true });
  await writeFile(RUN_FILE, JSON.stringify(run));

  if (!process.argv.includes('--no-build')) {
    const code = await new Promise((done) => next('build').on('exit', done));
    if (code !== 0) throw new Error('The build failed.');
  }
  next('start', '-p', String(PORT)).on('exit', async (code) => {
    await database.stop();
    process.exit(code ?? 0);
  });
}

main().catch((error) => { console.error(error); process.exit(1); });
