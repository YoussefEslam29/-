# Phase 1 — Browse: Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A phone-first site in Egyptian Arabic and English, light and dark, where a client can browse categories and products. No cart, no admin yet.

**Architecture:** One Next.js app. Pages read the menu through one cached function, `getCatalog()`, which gets its data from MongoDB when a connection string exists and from built-in sample data when it does not. Business rules (what is visible, what price to show, search) are plain functions with tests.

**Tech Stack:** Next.js 16.5.1 (App Router, Cache Components), TypeScript, Tailwind CSS 4, shadcn 4.24.1, next-intl 4.17.2, next-themes 0.4.6, Mongoose 9.13.4, Vitest 5.1.2, Playwright 1.66.0, Storybook 11.0.5.

**Trial run:** on 15 December 2026 tasks 1 to 7 were run in a throwaway folder with the same kind of Arabic path, on sample data. What broke was fixed below and run again, and every check passed. Not tried: a real Atlas database, her real photos, Vercel, a real phone.

**Spec:** [idea.md](idea.md) and [technical.md](technical.md). Looks: [design/DESIGN.md](design/DESIGN.md) and [design/loading-screen.html](design/loading-screen.html).

## Global Constraints

- Arabic is the default and reads right to left; English is under `/en`; the browser's language is ignored.
- Only start and end spacing (`ms-`, `me-`, `ps-`, `pe-`, `start-`, `end-`), never left or right.
- Tap targets are at least 44 px (`min-h-11`).
- Never invent prices. A missing price shows «السعر على واتساب».
- An empty or hidden category is not shown.
- Product photos are her real photos only; otherwise a placeholder.
- No client data is stored by the server.
- No Vercel-only services or packages.
- Secrets stay in `.env.local`, which is never committed.
- All commands run in Git Bash from the repository root.
- Commit at the end of each task. **Push or deploy only when the user says so.**
- The WhatsApp number is `201210582937`.
- Keep the pinned versions until the phase is done, even if Next.js prints an upgrade reminder.
- Join `buttonVariants()` with other classes through `cn()`, never by gluing strings. Glued strings lose the border of outline buttons in light mode.

## Not in this phase

Cart and WhatsApp order (phase 3), sign-in and dashboard (phase 2), today's dishes, offers, reviews, occasion form and motion (phase 4). Until the cart exists, the bottom bar has three items, not the four in the design. The logo is the name set in Aref Ruqaa until a clean logo file exists.

## What the user has to provide

| Item | Needed for | Blocks the phase? |
|---|---|---|
| Her real photos, saved in `public/photos/` | Product pictures | No, placeholders show |
| A MongoDB Atlas connection string in `.env.local` | Task 3, last step | No, sample data is used |
| A Vercel project connected to the GitHub repository | Task 8 | Only the preview deploy |

How to get each one is in [phase-0-content.md](phase-0-content.md).

## File map

```
src/proxy.ts                         language routing
src/i18n/{routing,navigation,request}.ts
src/messages/{ar,en}.json            every visible word
src/app/fonts.ts                     the three fonts
src/app/globals.css                  theme colours
src/app/icon.svg                     tab icon
public/share.png                     picture shown when a link is shared
src/app/[locale]/layout.tsx          html, fonts, providers
src/app/[locale]/loading.tsx         loading screen
src/app/[locale]/(site)/             layout, home, menu, category, product, about, error, not-found,
                                     [...rest] for unknown addresses
src/components/site/                 header, footer, bottom bar, buttons, photo, splash
src/features/catalog/                types, rules, sample data, sources, queries, components
src/lib/{db,money,site}.ts
src/models/{category,product}.ts
scripts/{seed,share-image}.ts
e2e/browse.spec.ts
```

---

### Task 1: Project scaffold and test runner

**Files:**
- Create: the Next.js project at the repository root, `vitest.config.mts`, `.env.example`, `src/lib/money.ts`
- Test: `src/lib/money.test.ts`

**Interfaces:**
- Produces: `formatPrice(piastres: number, locale: Locale): string`, `type Locale = 'ar' | 'en'` from `@/features/catalog/types`

- [x] **Step 1: Branch**

```bash
git switch -c phase-1-browse
```

- [x] **Step 2: Scaffold outside the repository, then copy in**

The folder name is Arabic and `Plans/` already exists, so `create-next-app` cannot run here directly.

```bash
tmp=$(mktemp -d)
(cd "$tmp" && npx --yes create-next-app@16.5.1 sonaa --ts --tailwind --eslint --app --src-dir \
  --cache-components --import-alias "@/*" --use-npm --disable-git --skip-install --yes)
cp -r "$tmp/sonaa/." .
npm install
```

Expected: `package.json` at the root with `"name": "sonaa"`, a new `AGENTS.md`, and `Plans/`, `.claude/`, `LICENSE` and `.gitattributes` untouched. Keep `AGENTS.md`: `.claude/CLAUDE.md` loads it.

`npm install` may warn that some install scripts were not run. Everything in this phase worked without them, so do not approve them.

Look at the new `next.config.ts`: its `turbopack.rules` entry is what compiles Tailwind. Task 4 edits this file and must keep that entry.

- [x] **Step 3: Install the libraries for this phase**

```bash
npm install next-intl@4.17.2 next-themes@0.4.6 mongoose@9.13.4
npm install -D vitest@5.1.2 @playwright/test@1.66.0 tsx@4.23.16 @types/node@24
```

`@types/node@24` is needed: the scaffold asks for version 20, and Vitest 5 refuses to install next to it.

- [x] **Step 4: Add scripts and environment example**

```bash
npm pkg set scripts.test="vitest run" \
  scripts.typecheck="next typegen && tsc --noEmit" \
  scripts.test:e2e="playwright test" \
  scripts.seed="tsx --env-file=.env.local scripts/seed.ts"
printf '\n!.env.example\n\n# tests and personal settings\n/test-results/\n/playwright-report/\n/.claude/settings.local.json\n' >> .gitignore
```

Create `.env.example`:

```
# Leave empty to run on the built-in sample data
MONGODB_URI=
# Set to "sample" to ignore MONGODB_URI
CATALOG_SOURCE=
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

Replace `README.md` with:

```md
# صُنّاع السعادة

Menu site for a home kitchen in Alexandria. It writes the order into WhatsApp.

    npm install
    npm run dev          # http://localhost:3000, on sample data
    npm test             # rules
    npm run test:e2e     # browser tests, needs Google Chrome

Settings go in `.env.local`; the names are in `.env.example`. Plans are in `Plans/`.
```

- [x] **Step 5: Configure Vitest**

Create `vitest.config.mts`:

```ts
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  test: { environment: 'node', include: ['src/**/*.test.ts'] },
});
```

- [x] **Step 6: Write the failing test**

Create `src/features/catalog/types.ts`:

```ts
export type Locale = 'ar' | 'en';

export type LocalizedText = { ar: string; en?: string };

export type Variant = { id: string; label: LocalizedText; pricePiastres: number | null };

export type Category = {
  id: string;
  name: LocalizedText;
  description?: LocalizedText;
  image?: string;
  order: number;
  hidden: boolean;
};

export type Product = {
  id: string;
  categoryId: string;
  name: LocalizedText;
  description?: LocalizedText;
  images: string[];
  variants: Variant[];
  noticeDays: number;
  soldOut: boolean;
  hidden: boolean;
};

export type Catalog = { categories: Category[]; products: Product[] };
```

Create `src/lib/money.test.ts`:

```ts
import { describe, expect, it } from 'vitest';
import { formatPrice } from './money';

describe('formatPrice', () => {
  it('writes the unit after the number in Arabic', () => {
    expect(formatPrice(12500, 'ar')).toBe('125 ج.م');
  });

  it('writes the unit before the number in English', () => {
    expect(formatPrice(12500, 'en')).toBe('EGP 125');
  });

  it('keeps piastres when there are any and groups thousands', () => {
    expect(formatPrice(125050, 'en')).toBe('EGP 1,250.5');
  });
});
```

- [x] **Step 7: Run it and see it fail**

Run: `npm test`
Expected: FAIL, cannot resolve `./money`.

- [x] **Step 8: Implement**

Create `src/lib/money.ts`:

```ts
import type { Locale } from '@/features/catalog/types';

const digits = new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 });

/** Western digits in both languages. */
export function formatPrice(piastres: number, locale: Locale): string {
  const amount = digits.format(piastres / 100);
  return locale === 'ar' ? `${amount} ج.م` : `EGP ${amount}`;
}
```

- [x] **Step 9: Run tests and a build**

Run: `npm test && npm run build`
Expected: 3 tests pass; build succeeds.

- [x] **Step 10: Commit**

```bash
git add -A
git commit -m "chore: scaffold Next.js app with test runner and price formatting"
```

---

### Task 2: Catalog rules

**Files:**
- Create: `src/features/catalog/rules.ts`
- Test: `src/features/catalog/rules.test.ts`

**Interfaces:**
- Consumes: types from `./types`
- Produces:
  - `text(value: LocalizedText, locale: Locale): string`
  - `visibleProducts(products: Product[]): Product[]`
  - `visibleCategories(categories: Category[], products: Product[]): Category[]`
  - `priceSummary(product: Product): PriceSummary` where `type PriceSummary = { kind: 'ask' } | { kind: 'exact'; piastres: number } | { kind: 'from'; piastres: number }`
  - `searchProducts(products: Product[], query: string): Product[]`

- [x] **Step 1: Write the failing tests**

Create `src/features/catalog/rules.test.ts`:

```ts
import { describe, expect, it } from 'vitest';
import { priceSummary, searchProducts, text, visibleCategories, visibleProducts } from './rules';
import type { Category, Product } from './types';

const product = (over: Partial<Product>): Product => ({
  id: 'p', categoryId: 'c', name: { ar: 'بسلة وجزر', en: 'Peas and carrots' }, images: [],
  variants: [], noticeDays: 0, soldOut: false, hidden: false, ...over,
});
const category = (id: string, over: Partial<Category> = {}): Category => ({
  id, name: { ar: id }, order: 0, hidden: false, ...over,
});
const size = (pricePiastres: number | null, id = 'a') => ({ id, label: { ar: id }, pricePiastres });

describe('text', () => {
  it('falls back to Arabic when English is missing', () => {
    expect(text({ ar: 'حلويات' }, 'en')).toBe('حلويات');
    expect(text({ ar: 'حلويات', en: 'Sweets' }, 'en')).toBe('Sweets');
  });
});

describe('visibility', () => {
  it('drops hidden products', () => {
    expect(visibleProducts([product({ hidden: true })])).toEqual([]);
  });

  it('keeps only categories that are shown and not empty, in order', () => {
    const categories = [
      category('late', { order: 2 }), category('early', { order: 1 }),
      category('empty'), category('off', { hidden: true }),
    ];
    const products = ['late', 'early', 'off'].map((id) => product({ id, categoryId: id }));
    expect(visibleCategories(categories, products).map((c) => c.id)).toEqual(['early', 'late']);
  });
});

describe('priceSummary', () => {
  it('asks when no size has a price', () => {
    expect(priceSummary(product({ variants: [size(null)] }))).toEqual({ kind: 'ask' });
    expect(priceSummary(product({ variants: [] }))).toEqual({ kind: 'ask' });
  });

  it('is exact when every size costs the same', () => {
    expect(priceSummary(product({ variants: [size(500), size(500, 'b')] })))
      .toEqual({ kind: 'exact', piastres: 500 });
  });

  it('starts from the lowest price when sizes differ or some are unpriced', () => {
    expect(priceSummary(product({ variants: [size(900), size(500, 'b')] })))
      .toEqual({ kind: 'from', piastres: 500 });
    expect(priceSummary(product({ variants: [size(900), size(null, 'b')] })))
      .toEqual({ kind: 'from', piastres: 900 });
  });
});

describe('searchProducts', () => {
  const peas = product({});
  const choc = product({ id: 'x', name: { ar: 'شوكولاتة بالأسامي' } });

  it('ignores Arabic spelling differences', () => {
    expect(searchProducts([peas, choc], 'بسله')).toEqual([peas]);
    expect(searchProducts([peas, choc], 'شُوكولاته بالاسامي')).toEqual([choc]);
  });

  it('searches the English name too', () => {
    expect(searchProducts([peas, choc], 'CARROT')).toEqual([peas]);
  });

  it('returns everything for an empty search', () => {
    expect(searchProducts([peas, choc], '  ')).toEqual([peas, choc]);
  });
});
```

- [x] **Step 2: Run and see them fail**

Run: `npm test`
Expected: FAIL, cannot resolve `./rules`.

- [x] **Step 3: Implement**

Create `src/features/catalog/rules.ts`:

```ts
import type { Category, Locale, LocalizedText, Product } from './types';

export type PriceSummary =
  | { kind: 'ask' }
  | { kind: 'exact'; piastres: number }
  | { kind: 'from'; piastres: number };

export function text(value: LocalizedText, locale: Locale): string {
  return (locale === 'en' && value.en) || value.ar;
}

export function visibleProducts(products: Product[]): Product[] {
  return products.filter((product) => !product.hidden);
}

export function visibleCategories(categories: Category[], products: Product[]): Category[] {
  const used = new Set(visibleProducts(products).map((product) => product.categoryId));
  return categories
    .filter((category) => !category.hidden && used.has(category.id))
    .sort((a, b) => a.order - b.order);
}

export function priceSummary(product: Product): PriceSummary {
  const prices = product.variants
    .map((variant) => variant.pricePiastres)
    .filter((price): price is number => price !== null);
  if (prices.length === 0) return { kind: 'ask' };

  const lowest = Math.min(...prices);
  const same = prices.length === product.variants.length && prices.every((price) => price === lowest);
  return { kind: same ? 'exact' : 'from', piastres: lowest };
}

function normalize(value: string): string {
  return value
    .replace(/[ً-ْٰـ]/g, '')
    .replace(/[أإآ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .toLowerCase()
    .trim();
}

export function searchProducts(products: Product[], query: string): Product[] {
  const wanted = normalize(query);
  if (!wanted) return products;
  return products.filter((product) =>
    [product.name.ar, product.name.en ?? ''].some((name) => normalize(name).includes(wanted)),
  );
}
```

- [x] **Step 4: Run tests**

Run: `npm test`
Expected: PASS.

- [x] **Step 5: Commit**

```bash
git add src/features/catalog
git commit -m "feat: add catalog visibility, price and search rules"
```

---

### Task 3: Data: sample, MongoDB and the cached query

**Files:**
- Create: `src/features/catalog/{sample,mappers,source,mongo-source,queries}.ts`, `src/lib/db.ts`, `src/models/{category,product}.ts`, `scripts/seed.ts`
- Test: `src/features/catalog/mappers.test.ts`, `src/features/catalog/source.test.ts`

**Interfaces:**
- Consumes: types, `visibleProducts`, `visibleCategories`
- Produces: `getCatalog(): Promise<Catalog>` (only visible items, cached with tag `catalog`), `sampleCatalog: Catalog`, `connectDb()`

- [x] **Step 1: Write the failing tests**

Create `src/features/catalog/mappers.test.ts`:

```ts
import { describe, expect, it } from 'vitest';
import { toCategory, toProduct } from './mappers';

describe('mappers', () => {
  it('turns a stored category into a plain object', () => {
    expect(toCategory({ _id: 'ready', name: { ar: 'جاهز', en: null }, order: 2 }))
      .toEqual({ id: 'ready', name: { ar: 'جاهز' }, order: 2, hidden: false });
  });

  it('fills the defaults of a stored product', () => {
    const stored = {
      _id: 'peas', categoryId: 'ready', name: { ar: 'بسلة' },
      variants: [{ id: 'bag', label: { ar: 'كيس' } }],
    };
    expect(toProduct(stored)).toEqual({
      id: 'peas', categoryId: 'ready', name: { ar: 'بسلة' }, images: [],
      variants: [{ id: 'bag', label: { ar: 'كيس' }, pricePiastres: null }],
      noticeDays: 0, soldOut: false, hidden: false,
    });
  });
});
```

Create `src/features/catalog/source.test.ts`:

```ts
import { describe, expect, it } from 'vitest';
import { catalogSourceName } from './source';

describe('catalogSourceName', () => {
  it('uses sample data without a connection string', () => {
    expect(catalogSourceName({})).toBe('sample');
  });

  it('uses MongoDB when a connection string exists', () => {
    expect(catalogSourceName({ MONGODB_URI: 'mongodb://x' })).toBe('mongo');
  });

  it('can be forced back to sample data', () => {
    expect(catalogSourceName({ MONGODB_URI: 'mongodb://x', CATALOG_SOURCE: 'sample' })).toBe('sample');
  });
});
```

- [x] **Step 2: Run and see them fail**

Run: `npm test`
Expected: FAIL, modules not found.

- [x] **Step 3: Sample data (only products seen on her page, no prices)**

Categories without products stay hidden by themselves, so the empty ones here are safe.

Create `src/features/catalog/sample.ts`:

```ts
import type { Catalog, Category, Product, Variant } from './types';

const category = (id: string, order: number, ar: string, en: string): Category => ({
  id, order, name: { ar, en }, hidden: false,
});

const size = (id: string, ar: string, en: string): Variant => ({
  id, label: { ar, en }, pricePiastres: null,
});

const product = (
  id: string, categoryId: string, ar: string, en: string,
  variants: Variant[] = [size('one', 'كيس', 'Bag')],
): Product => ({
  id, categoryId, name: { ar, en }, images: [], variants,
  noticeDays: 0, soldOut: false, hidden: false,
});

const boxes = [
  size('small', 'علبة صغيرة', 'Small box'),
  size('medium', 'علبة وسط', 'Medium box'),
  size('large', 'علبة كبيرة', 'Large box'),
];

export const sampleCatalog: Catalog = {
  categories: [
    category('home', 1, 'أكل بيتي', 'Home meals'),
    category('ready', 2, 'جاهز على التسوية', 'Ready to cook'),
    category('healthy', 3, 'أكل صحي', 'Healthy food'),
    category('chocolate', 4, 'شوكولاتة وهدايا', 'Chocolate and gifts'),
    category('sweets', 5, 'حلويات', 'Sweets'),
  ],
  products: [
    product('peas', 'ready', 'بسلة', 'Green peas'),
    product('peas-carrots', 'ready', 'بسلة وجزر', 'Peas and carrots'),
    product('zucchini', 'ready', 'كوسة متقورة للمحشي', 'Cored zucchini'),
    product('peppers', 'ready', 'فلفل متقور للمحشي', 'Cored peppers'),
    product('potatoes', 'ready', 'بطاطس متقورة للمحشي', 'Cored potatoes'),
    product('names-chocolate', 'chocolate', 'شوكولاتة بالأسامي', 'Chocolate with names', boxes),
    product('flower-bouquet', 'chocolate', 'بوكيه ورد شوكولاتة', 'Chocolate flower bouquet',
      [size('one', 'بوكيه', 'Bouquet')]),
  ],
};
```

If her real photos are in `public/photos/`, add their paths to the matching product's `images`, for example `images: ['/photos/peas.jpg']`. Prepare them first as described in [phase-0-content.md](phase-0-content.md): phone photos can carry the location of her home.

- [x] **Step 4: Mappers and source choice**

Create `src/features/catalog/mappers.ts`:

```ts
import type { Category, LocalizedText, Product } from './types';

type RawText = { ar: string; en?: string | null };

export type RawCategory = {
  _id: string; name: RawText; description?: RawText | null; image?: string | null;
  order?: number; hidden?: boolean;
};

export type RawProduct = {
  _id: string; categoryId: string; name: RawText; description?: RawText | null;
  images?: string[]; variants?: { id: string; label: RawText; pricePiastres?: number | null }[];
  noticeDays?: number; soldOut?: boolean; hidden?: boolean;
};

const toText = (raw: RawText): LocalizedText => (raw.en ? { ar: raw.ar, en: raw.en } : { ar: raw.ar });

export function toCategory(raw: RawCategory): Category {
  return {
    id: raw._id,
    name: toText(raw.name),
    ...(raw.description ? { description: toText(raw.description) } : {}),
    ...(raw.image ? { image: raw.image } : {}),
    order: raw.order ?? 0,
    hidden: raw.hidden ?? false,
  };
}

export function toProduct(raw: RawProduct): Product {
  return {
    id: raw._id,
    categoryId: raw.categoryId,
    name: toText(raw.name),
    ...(raw.description ? { description: toText(raw.description) } : {}),
    images: [...(raw.images ?? [])],
    variants: (raw.variants ?? []).map((variant) => ({
      id: variant.id,
      label: toText(variant.label),
      pricePiastres: variant.pricePiastres ?? null,
    })),
    noticeDays: raw.noticeDays ?? 0,
    soldOut: raw.soldOut ?? false,
    hidden: raw.hidden ?? false,
  };
}
```

Create `src/features/catalog/source.ts`:

```ts
import { sampleCatalog } from './sample';
import type { Catalog } from './types';

export function catalogSourceName(env: Record<string, string | undefined>): 'sample' | 'mongo' {
  return env.CATALOG_SOURCE === 'sample' || !env.MONGODB_URI ? 'sample' : 'mongo';
}

export async function loadCatalog(): Promise<Catalog> {
  if (catalogSourceName(process.env) === 'sample') return sampleCatalog;
  const { loadFromMongo } = await import('./mongo-source');
  return loadFromMongo();
}
```

- [x] **Step 5: Database connection, models and MongoDB source**

Create `src/lib/db.ts`:

```ts
import mongoose from 'mongoose';

const cache = globalThis as unknown as { mongoosePromise?: Promise<typeof mongoose> };

export function connectDb(): Promise<typeof mongoose> {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error('MONGODB_URI is not set');

  cache.mongoosePromise ??= mongoose
    .connect(uri, { serverSelectionTimeoutMS: 5000 })
    .catch((error) => {
      cache.mongoosePromise = undefined;
      throw error;
    });
  return cache.mongoosePromise;
}
```

Create `src/models/category.ts`:

```ts
import mongoose, { Schema } from 'mongoose';

export const textSchema = new Schema(
  { ar: { type: String, required: true }, en: String },
  { _id: false },
);

const categorySchema = new Schema({
  _id: { type: String, required: true },
  name: { type: textSchema, required: true },
  description: textSchema,
  image: String,
  order: { type: Number, default: 0 },
  hidden: { type: Boolean, default: false },
});

export const CategoryModel =
  mongoose.models.Category || mongoose.model('Category', categorySchema);
```

Create `src/models/product.ts`:

```ts
import mongoose, { Schema } from 'mongoose';
import { textSchema } from './category';

const variantSchema = new Schema(
  {
    id: { type: String, required: true },
    label: { type: textSchema, required: true },
    pricePiastres: { type: Number, default: null },
  },
  { _id: false, id: false },
);

const productSchema = new Schema(
  {
    _id: { type: String, required: true },
    categoryId: { type: String, required: true, index: true },
    name: { type: textSchema, required: true },
    description: textSchema,
    images: [String],
    variants: [variantSchema],
    noticeDays: { type: Number, default: 0 },
    soldOut: { type: Boolean, default: false },
    hidden: { type: Boolean, default: false },
  },
  { timestamps: true },
);

export const ProductModel = mongoose.models.Product || mongoose.model('Product', productSchema);
```

Create `src/features/catalog/mongo-source.ts`:

```ts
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
```

Create `src/features/catalog/queries.ts`:

```ts
import { cacheLife, cacheTag } from 'next/cache';
import { visibleCategories, visibleProducts } from './rules';
import { loadCatalog } from './source';
import type { Catalog } from './types';

export async function getCatalog(): Promise<Catalog> {
  'use cache';
  cacheLife('hours');
  cacheTag('catalog');

  const all = await loadCatalog();
  const products = visibleProducts(all.products);
  return { categories: visibleCategories(all.categories, products), products };
}
```

- [x] **Step 6: Seed script**

Create `scripts/seed.ts`:

```ts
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
```

- [x] **Step 7: Run tests**

Run: `npm test && npm run typecheck`
Expected: all pass.

- [ ] **Step 8: Seed the real database (only if the user has added `MONGODB_URI` to `.env.local`)**

The user pastes the connection string into `.env.local`. Do not open or print that file. The string must name the database (`…mongodb.net/sonaa?…`); without a name everything lands in a database called `test`.

Run: `npm run seed`
Expected: `Added 7 products.`

The menu is cached for about an hour, so a change made by hand in Atlas does not show at once. Run `npm run build` again to see it.

- [x] **Step 9: Commit**

```bash
git add src scripts
git commit -m "feat: load the catalog from MongoDB or sample data"
```

---

### Task 4: Languages, right to left, fonts and colours

**Files:**
- Create: `src/i18n/{routing,navigation,request}.ts`, `src/proxy.ts`, `src/messages/{ar,en}.json`, `src/app/fonts.ts`, `src/app/[locale]/layout.tsx`, `src/app/[locale]/(site)/page.tsx` (temporary), `src/components/theme-provider.tsx`, `playwright.config.ts`, `e2e/browse.spec.ts`
- Modify: `next.config.ts`, `src/app/globals.css`
- Delete: `src/app/layout.tsx`, `src/app/page.tsx`, the scaffold's pictures in `public/`

**Interfaces:**
- Produces: `routing`, `Link`, `usePathname` from `@/i18n/navigation`; message namespaces `Meta, Nav, Home, Menu, Product, About, Errors, Splash`; Tailwind colours `bg-background, bg-card, text-primary, text-muted-foreground, text-offer`; `font-heading`

- [x] **Step 1: Add shadcn with right-to-left support**

```bash
npx --yes shadcn@4.24.1 init --defaults --rtl
npx --yes shadcn@4.24.1 add direction button input skeleton
```

Expected: `components.json` contains `"rtl": true`.

- [x] **Step 2: Write the failing browser tests**

Create `playwright.config.ts`:

```ts
import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './e2e',
  // Uses the Google Chrome already on the computer, so no browser is downloaded.
  use: { baseURL: 'http://localhost:3100', channel: 'chrome' },
  // An English browser proves that Arabic is still the default.
  projects: [{ name: 'phone', use: { ...devices['Pixel 7'], locale: 'en-US' } }],
  webServer: {
    command: 'npm run build && npm run start -- -p 3100',
    url: 'http://localhost:3100',
    env: { CATALOG_SOURCE: 'sample' },
    timeout: 180_000,
  },
});
```

Create `e2e/browse.spec.ts`:

```ts
import { expect, test } from '@playwright/test';

test('first visit is Arabic and right to left', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('lang', 'ar');
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('صناعة الطعم... وصناعة اللحظة');
});

test('/en is English and left to right', async ({ page }) => {
  await page.goto('/en');
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.locator('html')).toHaveAttribute('dir', 'ltr');
});
```

Run: `npm run test:e2e`
Expected: FAIL, the heading and `dir` attribute are missing.

On a computer without Chrome, remove `channel` and ask the user before running `npx playwright install chromium`.

- [x] **Step 3: Language routing**

`next.config.ts`:

```ts
import type { NextConfig } from 'next';
import createNextIntlPlugin from 'next-intl/plugin';

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  // Tailwind is compiled here. Without this rule the build passes but the site has no styles.
  turbopack: {
    rules: { '*.css': { loaders: ['@tailwindcss/turbopack'], as: '*.css' } },
  },
};

export default createNextIntlPlugin()(nextConfig);
```

`src/i18n/routing.ts`:

```ts
import { defineRouting } from 'next-intl/routing';

export const routing = defineRouting({
  locales: ['ar', 'en'],
  defaultLocale: 'ar',
  localePrefix: 'as-needed',
  localeDetection: false,
  localeCookie: false,
});
```

`src/i18n/navigation.ts`:

```ts
import { createNavigation } from 'next-intl/navigation';
import { routing } from './routing';

export const { Link, usePathname } = createNavigation(routing);
```

`src/i18n/request.ts`:

```ts
import { hasLocale } from 'next-intl';
import { getRequestConfig } from 'next-intl/server';
import { notFound } from 'next/navigation';
import * as rootParams from 'next/root-params';
import { routing } from './routing';

export default getRequestConfig(async () => {
  const locale = await rootParams.locale();
  if (!hasLocale(routing.locales, locale)) notFound();

  return {
    locale,
    timeZone: 'Africa/Cairo',
    messages: (await import(`../messages/${locale}.json`)).default,
  };
});
```

`src/proxy.ts`:

```ts
import createMiddleware from 'next-intl/middleware';
import { routing } from './i18n/routing';

export default createMiddleware(routing);

export const config = { matcher: '/((?!api|_next|_vercel|.*\\..*).*)' };
```

- [x] **Step 4: All the words**

`src/messages/ar.json`:

```json
{
  "Meta": { "title": "صُنّاع السعادة", "description": "أكل بيتي وشوكولاتة وحلويات في إسكندرية. اطلب على واتساب." },
  "Nav": { "label": "القائمة الرئيسية", "home": "الرئيسية", "menu": "المنيو", "about": "عن المطبخ", "whatsapp": "واتساب", "language": "English", "theme": "غيّر الإضاءة" },
  "Home": {
    "slogan": "صناعة الطعم... وصناعة اللحظة",
    "tagline": "حلويات شوكولاتة وأكلات بيتية",
    "categories": "بتدور على إيه؟",
    "fromKitchen": "من المطبخ",
    "seeMenu": "شوف المنيو كله",
    "customTitle": "عايز حاجة مخصوص؟",
    "customText": "شوكولاتة بالأسامي لأعياد الميلاد والمناسبات",
    "customButton": "اطلب مخصوص",
    "customMessage": "أهلاً صناع السعادة، عايز أطلب حاجة مخصوص"
  },
  "Menu": { "title": "المنيو", "all": "الكل", "search": "دور على أكلة أو حلو", "empty": "مفيش حاجة بالاسم ده. جرّب كلمة تانية." },
  "Product": {
    "priceOnWhatsapp": "السعر على واتساب",
    "from": "يبدأ من {price}",
    "soldOut": "خلص النهارده",
    "notice": "محتاج حجز قبلها: {days, plural, one {يوم} two {يومين} few {# أيام} other {# يوم}}",
    "sizes": "الأحجام",
    "share": "ابعته لحد",
    "copied": "اللينك اتنسخ",
    "ask": "اسأل عنه على واتساب",
    "askMessage": "أهلاً صناع السعادة، عايز أسأل عن: {name}"
  },
  "About": {
    "title": "عن المطبخ",
    "story": "أكل بيتي وشوكولاتة هاند ميد من مطبخنا في إسكندرية.",
    "delivery": "بنوصّل في إسكندرية، ومصاريف التوصيل بتتحدد على واتساب.",
    "payment": "الدفع: كاش عند الاستلام أو إنستاباي.",
    "call": "اتصل بينا",
    "facebook": "صفحتنا على فيسبوك",
    "privacy": "الموقع مش بيحفظ أي بيانات عنك."
  },
  "Errors": {
    "title": "حصلت مشكلة",
    "text": "مقدرناش نعرض الصفحة دلوقتي. تقدر تطلب على واتساب على طول.",
    "retry": "جرّب تاني",
    "notFoundTitle": "الصفحة دي مش موجودة",
    "notFoundText": "يمكن المنتج اتشال أو اللينك غلط.",
    "backHome": "ارجع للرئيسية"
  },
  "Splash": { "name": "صُنّاع السعادة", "slogan": "صناعة الطعم... وصناعة اللحظة", "slow": "النت بطيء شوية، ثواني وكله يظهر", "loading": "جاري التحميل" }
}
```

`src/messages/en.json`:

```json
{
  "Meta": { "title": "Sonaa El Saada", "description": "Home meals, chocolate and sweets in Alexandria. Order on WhatsApp." },
  "Nav": { "label": "Main menu", "home": "Home", "menu": "Menu", "about": "About", "whatsapp": "WhatsApp", "language": "العربية", "theme": "Switch light or dark" },
  "Home": {
    "slogan": "Making the taste, and making the moment",
    "tagline": "Sweets, chocolate and home cooking",
    "categories": "What are you looking for?",
    "fromKitchen": "From the kitchen",
    "seeMenu": "See the whole menu",
    "customTitle": "Want something special?",
    "customText": "Chocolate with names for birthdays and occasions",
    "customButton": "Order something special",
    "customMessage": "Hello Sonaa El Saada, I would like to order something special"
  },
  "Menu": { "title": "Menu", "all": "All", "search": "Search for a dish or a sweet", "empty": "Nothing by that name. Try another word." },
  "Product": {
    "priceOnWhatsapp": "Price on WhatsApp",
    "from": "From {price}",
    "soldOut": "Sold out today",
    "notice": "Order {days, plural, one {# day} other {# days}} ahead",
    "sizes": "Sizes",
    "share": "Share",
    "copied": "Link copied",
    "ask": "Ask about it on WhatsApp",
    "askMessage": "Hello Sonaa El Saada, I would like to ask about: {name}"
  },
  "About": {
    "title": "About the kitchen",
    "story": "Home cooking and handmade chocolate from our kitchen in Alexandria.",
    "delivery": "We deliver in Alexandria. The delivery fee is agreed on WhatsApp.",
    "payment": "Payment: cash on delivery or InstaPay.",
    "call": "Call us",
    "facebook": "Our Facebook page",
    "privacy": "This site does not store any information about you."
  },
  "Errors": {
    "title": "Something went wrong",
    "text": "We could not show this page right now. You can order on WhatsApp directly.",
    "retry": "Try again",
    "notFoundTitle": "This page does not exist",
    "notFoundText": "The product may have been removed, or the link is wrong.",
    "backHome": "Back to home"
  },
  "Splash": { "name": "صُنّاع السعادة", "slogan": "Making the taste, and making the moment", "slow": "Slow connection, one moment", "loading": "Loading" }
}
```

- [x] **Step 5: Fonts, theme provider and root layout**

`src/app/fonts.ts`:

```ts
import { Aref_Ruqaa, Cormorant_Garamond, Tajawal } from 'next/font/google';

const aref = Aref_Ruqaa({ subsets: ['arabic', 'latin'], weight: ['400', '700'], variable: '--font-aref' });
const tajawal = Tajawal({ subsets: ['arabic', 'latin'], weight: ['400', '500', '700'], variable: '--font-tajawal' });
const cormorant = Cormorant_Garamond({ subsets: ['latin'], weight: ['600', '700'], variable: '--font-cormorant' });

export const fontClasses = [aref.variable, tajawal.variable, cormorant.variable];
```

`src/components/theme-provider.tsx`:

```tsx
'use client';

import { ThemeProvider as NextThemesProvider } from 'next-themes';
import type { ComponentProps } from 'react';

export function ThemeProvider({ children, ...props }: ComponentProps<typeof NextThemesProvider>) {
  return <NextThemesProvider {...props}>{children}</NextThemesProvider>;
}
```

Delete the scaffold's page, layout and pictures:

```bash
rm src/app/layout.tsx src/app/page.tsx public/{file,globe,next,vercel,window}.svg
```

`src/app/[locale]/layout.tsx`:

```tsx
import type { Metadata } from 'next';
import { NextIntlClientProvider } from 'next-intl';
import { getLocale, getTranslations } from 'next-intl/server';
import { ThemeProvider } from '@/components/theme-provider';
import { DirectionProvider } from '@/components/ui/direction';
import { routing } from '@/i18n/routing';
import { fontClasses } from '../fonts';
import '../globals.css';

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('Meta');
  return {
    metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'),
    title: { default: t('title'), template: `%s | ${t('title')}` },
    description: t('description'),
    // Pages that set their own openGraph must name a picture again: it replaces this whole object.
    openGraph: { type: 'website', title: t('title'), description: t('description'), images: ['/share.png'] },
  };
}

export default async function LocaleLayout({ children }: LayoutProps<'/[locale]'>) {
  const locale = await getLocale();
  const direction = locale === 'ar' ? 'rtl' : 'ltr';

  return (
    <html lang={locale} dir={direction} className={fontClasses.join(' ')} suppressHydrationWarning>
      <body className="bg-background font-sans text-foreground antialiased">
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
          <DirectionProvider direction={direction}>
            <NextIntlClientProvider>{children}</NextIntlClientProvider>
          </DirectionProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
```

Temporary `src/app/[locale]/(site)/page.tsx` (replaced in Task 6):

```tsx
import { useTranslations } from 'next-intl';

export default function HomePage() {
  const t = useTranslations('Home');
  return <h1>{t('slogan')}</h1>;
}
```

- [x] **Step 6: Colours**

Tailwind also reads the skills and the plans and ships every class it finds there (54 KB of CSS instead of 31 KB in the trial run). In `src/app/globals.css`, right after `@import "tailwindcss";`, add:

```
@source not "../../.claude";
@source not "../../Plans";
```

Then delete the `:root { … }` and `.dark { … }` blocks that shadcn wrote in `src/app/globals.css`, and append:

```css
:root {
  --background: #fbf6ec; --foreground: #2b1b14;
  --card: #fffdf8; --card-foreground: #2b1b14;
  --popover: #fffdf8; --popover-foreground: #2b1b14;
  --primary: #8a6a1f; --primary-foreground: #fbf6ec;
  --secondary: #f1e7d3; --secondary-foreground: #2b1b14;
  --muted: #f1e7d3; --muted-foreground: #6e5a4b;
  --accent: #f1e7d3; --accent-foreground: #2b1b14;
  --border: #e6d7bc; --input: #e6d7bc; --ring: #8a6a1f;
  --destructive: #a3362c; --radius: 0.875rem;
  --offer: #a94e5e; --choc: #4a2c1d; --drizzle: #e7c46a;
  --font-display: var(--font-aref);
}

.dark {
  --background: #2b1b14; --foreground: #fbf6ec;
  --card: #3b2419; --card-foreground: #fbf6ec;
  --popover: #3b2419; --popover-foreground: #fbf6ec;
  --primary: #c9a24b; --primary-foreground: #2b1b14;
  --secondary: #4a2c1d; --secondary-foreground: #fbf6ec;
  --muted: #4a2c1d; --muted-foreground: #cdbba8;
  --accent: #4a2c1d; --accent-foreground: #fbf6ec;
  --border: #5c4024; --input: #5c4024; --ring: #c9a24b;
  --destructive: #f08a7e;
  --offer: #e08d9c; --choc: #6b3f28;
}

html[lang='en'] { --font-display: var(--font-cormorant); }

@theme inline {
  --color-offer: var(--offer);
  --font-sans: var(--font-tajawal), system-ui, sans-serif;
  --font-heading: var(--font-display), serif;
  /* Headings only. Tailwind's own values are tighter, and the tails of Aref Ruqaa then touch the next line. */
  --text-lg--line-height: 1.5; --text-xl--line-height: 1.5; --text-2xl--line-height: 1.5; --text-3xl--line-height: 1.5;
}
```

- [x] **Step 7: Run the tests**

Run: `npm run test:e2e`
Expected: 2 pass.

Then run `npm run dev` and open the home page: the background must be cream and the text in Tajawal (this temporary heading has no `font-heading`; Aref Ruqaa first shows in the header, Task 5). The tests pass even when no styles load, so look.

- [x] **Step 8: Commit**

```bash
git add -A
git commit -m "feat: add Arabic-first routing, fonts and light and dark colours"
```

---

### Task 5: Site frame and loading screen

**Files:**
- Create: `src/lib/site.ts`, `src/components/site/{header,footer,bottom-bar,language-button,theme-button}.tsx`, `src/components/site/splash.tsx`, `src/components/site/splash.module.css`, `src/app/[locale]/(site)/layout.tsx`, `src/app/[locale]/(site)/{error,not-found}.tsx`, `src/app/[locale]/loading.tsx`, `src/app/[locale]/(site)/[...rest]/page.tsx`
- Modify: `e2e/browse.spec.ts`

**Interfaces:**
- Consumes: `Link`, `usePathname`, messages
- Produces: `site` (`phoneDisplay`, `phoneHref`, `facebook`), `whatsappUrl(message?: string): string`

- [x] **Step 1: Add the failing browser tests**

Append to `e2e/browse.spec.ts`:

```ts
test('the language button switches both ways', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: 'English' }).click();
  await expect(page).toHaveURL(/\/en$/);
  await expect(page.locator('html')).toHaveAttribute('dir', 'ltr');
  await page.getByRole('link', { name: 'العربية' }).click();
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
});

test('the light button switches to dark', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/');
  await page.getByRole('button', { name: 'غيّر الإضاءة' }).click();
  await expect(page.locator('html')).toHaveClass(/dark/);
});

test('dark mode survives a language switch', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/');
  await page.getByRole('button', { name: 'غيّر الإضاءة' }).click();
  await page.getByRole('link', { name: 'English' }).click();
  await expect(page).toHaveURL(/\/en$/);
  await expect(page.locator('html')).toHaveClass(/dark/);
});

test('the WhatsApp link goes to her number', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('navigation', { name: 'القائمة الرئيسية' })
    .getByRole('link', { name: 'واتساب' })).toHaveAttribute('href', 'https://wa.me/201210582937');
});

test('an unknown address says so', async ({ page }) => {
  await page.goto('/nothing-here');
  await expect(page.getByRole('heading', { name: 'الصفحة دي مش موجودة' })).toBeVisible();
});
```

Run: `npm run test:e2e`
Expected: the five new tests FAIL.

- [x] **Step 2: Site details**

`src/lib/site.ts`:

```ts
export const site = {
  whatsapp: '201210582937',
  phoneDisplay: '+20 12 10582937',
  phoneHref: 'tel:+201210582937',
  facebook: 'https://www.facebook.com/profile.php?id=61578144632708',
};

export function whatsappUrl(message?: string): string {
  const base = `https://wa.me/${site.whatsapp}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}
```

- [x] **Step 3: Buttons**

`src/components/site/language-button.tsx`:

```tsx
'use client';

import { useLocale, useTranslations } from 'next-intl';
import { Link, usePathname } from '@/i18n/navigation';

export function LanguageButton() {
  const locale = useLocale();
  const pathname = usePathname();
  const t = useTranslations('Nav');
  const other = locale === 'ar' ? 'en' : 'ar';

  return (
    <Link href={pathname} locale={other} aria-label={t('language')}
      className="flex min-h-11 min-w-11 items-center justify-center rounded-full border text-sm font-bold">
      {other === 'en' ? 'EN' : 'ع'}
    </Link>
  );
}
```

`src/components/site/theme-button.tsx`:

```tsx
'use client';

import { Moon, Sun } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useTheme } from 'next-themes';

export function ThemeButton() {
  const t = useTranslations('Nav');
  const { resolvedTheme, setTheme } = useTheme();

  return (
    <button type="button" aria-label={t('theme')}
      onClick={() => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')}
      className="flex min-h-11 min-w-11 items-center justify-center rounded-full border">
      {/* CSS picks the icon, so server and browser render the same markup */}
      <Moon className="size-5 dark:hidden" aria-hidden="true" />
      <Sun className="hidden size-5 dark:block" aria-hidden="true" />
    </button>
  );
}
```

- [x] **Step 4: Header, bottom bar and footer**

`src/components/site/header.tsx`:

```tsx
import { useTranslations } from 'next-intl';
import { Suspense } from 'react';
import { Link } from '@/i18n/navigation';
import { LanguageButton } from './language-button';
import { ThemeButton } from './theme-button';

export function Header() {
  const t = useTranslations('Meta');
  const nav = useTranslations('Nav');

  return (
    <header className="mx-auto flex max-w-3xl items-center justify-between gap-3 px-4 py-3">
      <Link href="/" className="flex min-h-11 items-center font-heading text-2xl font-bold text-primary">{t('title')}</Link>
      <div className="flex items-center gap-2">
        <nav className="hidden gap-4 md:flex">
          <Link href="/menu" className="flex min-h-11 items-center">{nav('menu')}</Link>
          <Link href="/about" className="flex min-h-11 items-center">{nav('about')}</Link>
        </nav>
        <Suspense fallback={<span className="size-11" />}>
          <LanguageButton />
        </Suspense>
        <ThemeButton />
      </div>
    </header>
  );
}
```

`src/components/site/bottom-bar.tsx`:

```tsx
'use client';

import { House, MessageCircle, UtensilsCrossed } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Link, usePathname } from '@/i18n/navigation';
import { whatsappUrl } from '@/lib/site';

const item = 'flex min-h-14 flex-1 flex-col items-center justify-center gap-1 text-xs font-medium';

export function BottomBar() {
  const t = useTranslations('Nav');
  const pathname = usePathname();
  const tone = (active: boolean) => `${item} ${active ? 'text-primary' : 'text-muted-foreground'}`;

  return (
    <nav aria-label={t('label')}
      className="fixed inset-x-0 bottom-0 z-10 flex border-t bg-card pb-[env(safe-area-inset-bottom)] shadow-[0_-4px_16px_rgb(43_27_20/0.08)] md:hidden">
      <Link href="/" className={tone(pathname === '/')} aria-current={pathname === '/' ? 'page' : undefined}>
        <House className="size-5" aria-hidden="true" />{t('home')}
      </Link>
      <Link href="/menu" className={tone(pathname.startsWith('/menu'))}>
        <UtensilsCrossed className="size-5" aria-hidden="true" />{t('menu')}
      </Link>
      <a href={whatsappUrl()} className={tone(false)}>
        <MessageCircle className="size-5" aria-hidden="true" />{t('whatsapp')}
      </a>
    </nav>
  );
}
```

`src/components/site/footer.tsx`:

```tsx
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { site, whatsappUrl } from '@/lib/site';

const link = 'flex min-h-11 min-w-11 items-center underline-offset-4 hover:underline';

export function Footer() {
  const t = useTranslations('About');
  const nav = useTranslations('Nav');

  return (
    <footer className="mx-auto mt-10 max-w-3xl border-t px-4 py-6 text-sm text-muted-foreground">
      <p>{t('delivery')}</p>
      <div className="flex flex-wrap gap-x-5">
        <Link href="/about" className={link}>{nav('about')}</Link>
        <a href={whatsappUrl()} className={link}>{nav('whatsapp')}</a>
        <a href={site.phoneHref} className={link}><bdi dir="ltr">{site.phoneDisplay}</bdi></a>
        <a href={site.facebook} className={link}>{t('facebook')}</a>
      </div>
    </footer>
  );
}
```

`src/app/[locale]/(site)/layout.tsx`:

```tsx
import { Suspense, type ReactNode } from 'react';
import { BottomBar } from '@/components/site/bottom-bar';
import { Footer } from '@/components/site/footer';
import { Header } from '@/components/site/header';

export default function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <div className="pb-24 md:pb-6">
      <Header />
      <main className="mx-auto max-w-3xl px-4">{children}</main>
      <Footer />
      <Suspense>
        <BottomBar />
      </Suspense>
    </div>
  );
}
```

- [x] **Step 5: Error and not-found pages**

`src/app/[locale]/(site)/error.tsx`:

```tsx
'use client';

import { useTranslations } from 'next-intl';
import { Button, buttonVariants } from '@/components/ui/button';
import { whatsappUrl } from '@/lib/site';
import { cn } from '@/lib/utils';

export default function ErrorPage({ retry }: { error: unknown; retry: () => void }) {
  const t = useTranslations('Errors');
  const nav = useTranslations('Nav');

  return (
    <div className="flex flex-col items-center gap-4 py-16 text-center">
      <h1 className="font-heading text-2xl font-bold">{t('title')}</h1>
      <p className="text-muted-foreground">{t('text')}</p>
      <a href={whatsappUrl()} className={cn(buttonVariants(), 'min-h-11')}>{nav('whatsapp')}</a>
      <Button variant="outline" className="min-h-11" onClick={() => retry()}>{t('retry')}</Button>
    </div>
  );
}
```

`src/app/[locale]/(site)/not-found.tsx`:

```tsx
import { useTranslations } from 'next-intl';
import { buttonVariants } from '@/components/ui/button';
import { Link } from '@/i18n/navigation';
import { cn } from '@/lib/utils';

export default function NotFound() {
  const t = useTranslations('Errors');

  return (
    <div className="flex flex-col items-center gap-4 py-16 text-center">
      <h1 className="font-heading text-2xl font-bold">{t('notFoundTitle')}</h1>
      <p className="text-muted-foreground">{t('notFoundText')}</p>
      <Link href="/" className={cn(buttonVariants(), 'min-h-11')}>{t('backHome')}</Link>
    </div>
  );
}
```

Unknown addresses go through a catch-all inside the group, so they get the same header and bar. Create `src/app/[locale]/(site)/[...rest]/page.tsx`:

```tsx
import { notFound } from 'next/navigation';

export default function CatchAll() {
  notFound();
}
```

- [x] **Step 6: Loading screen (ported from `Plans/design/loading-screen.html`)**

`src/components/site/splash.module.css`:

```css
.loader {
  position: fixed; inset: 0; z-index: 50;
  display: grid; place-content: center; justify-items: center; gap: 6px;
  padding: 24px; background: var(--background); color: var(--foreground); text-align: center;
  opacity: 0; animation: appear 0.25s ease-out 0.3s forwards;
}
.art { width: min(62vw, 230px); height: auto; overflow: visible; }
.ink {
  fill: none; stroke: var(--primary); stroke-width: 3.2; stroke-linecap: round; stroke-linejoin: round;
  stroke-dasharray: 1 2; stroke-dashoffset: 1; opacity: 0;
}
.pot { composes: ink; animation: draw 0.7s ease-out 0.3s forwards; }
.rise { composes: ink; animation: draw 0.4s ease-in 0.9s forwards; }
.heart { composes: ink; animation: draw 0.6s ease-out 1.25s forwards; }
.fill { fill: var(--choc); transform: translateY(84px); animation: pour 0.7s cubic-bezier(0.3, 0.7, 0.3, 1) 1.65s forwards; }
.drizzle {
  fill: none; stroke: var(--drizzle); stroke-width: 3; stroke-linecap: round;
  stroke-dasharray: 1 2; stroke-dashoffset: 1; opacity: 0; animation: draw 0.5s ease-in-out 2.25s forwards;
}
.chocolate { transform-origin: 100px 66px; animation: beat 1.9s ease-in-out 2.9s infinite; }
.wisp { fill: none; stroke: var(--primary); stroke-width: 2.4; stroke-linecap: round; opacity: 0; animation: wisp 2.4s ease-in-out 2.6s infinite; }
.wispLate { composes: wisp; animation-delay: 3.8s; }
.name { font-family: var(--font-aref), serif; font-weight: 700; font-size: clamp(30px, 9vw, 42px); line-height: 1.6; opacity: 0; animation: up 0.6s ease-out 0.55s forwards; }
.slogan { font-size: 15px; color: var(--muted-foreground); opacity: 0; animation: up 0.6s ease-out 0.95s forwards; }
.slow { margin-top: 18px; min-height: 1.6em; font-size: 14px; color: var(--muted-foreground); opacity: 0; animation: up 0.5s ease-out 6s forwards; }

@keyframes appear { to { opacity: 1; } }
@keyframes draw { 0% { opacity: 0; stroke-dashoffset: 1; } 2% { opacity: 1; } 100% { opacity: 1; stroke-dashoffset: 0; } }
@keyframes pour { to { transform: translateY(0); } }
@keyframes up { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }
@keyframes beat { 0%, 30%, 100% { transform: scale(1); } 10% { transform: scale(1.06); } 20% { transform: scale(1.01); } }
@keyframes wisp { 0% { opacity: 0; transform: translateY(8px); } 45% { opacity: 0.55; } 100% { opacity: 0; transform: translateY(-14px); } }

@media (prefers-reduced-motion: reduce) {
  .pot, .rise, .heart, .drizzle { animation: none; opacity: 1; stroke-dashoffset: 0; }
  .fill { animation: none; transform: none; }
  .name, .slogan { animation: none; opacity: 1; }
  .chocolate { animation: none; }
  .wisp, .wispLate { display: none; }
}
```

`src/components/site/splash.tsx`:

```tsx
import { useTranslations } from 'next-intl';
import styles from './splash.module.css';

const HEART = 'M100 102 C72 86 52 68 57 46 C62 26 90 24 100 48 C110 24 138 26 143 46 C148 68 128 86 100 102 Z';
const POT = [
  'M92 148 C92 137 108 137 108 148',
  'M54 164 C76 143 124 143 146 164',
  'M44 166 H156',
  'M54 168 L58 196 Q61 210 77 210 H123 Q139 210 142 196 L146 168',
  'M55 176 C38 172 37 192 57 189',
  'M145 176 C162 172 163 192 143 189',
];

export function Splash() {
  const t = useTranslations('Splash');

  return (
    <div className={styles.loader} role="status">
      <svg className={styles.art} viewBox="0 0 200 220" aria-hidden="true">
        <defs>
          <clipPath id="splash-heart"><path d={HEART} /></clipPath>
        </defs>
        <g className={styles.chocolate}>
          <g clipPath="url(#splash-heart)">
            <rect className={styles.fill} x="48" y="24" width="104" height="82" />
            <path className={styles.drizzle} pathLength={1} d="M150 50 C136 68 130 42 116 60 S96 74 88 56 S66 72 52 54" />
          </g>
          <path className={styles.heart} pathLength={1} d="M100 102 C72 86 52 68 57 46 C62 26 90 24 100 48" />
          <path className={styles.heart} pathLength={1} d="M100 102 C128 86 148 68 143 46 C138 26 110 24 100 48" />
        </g>
        <path className={styles.rise} pathLength={1} d="M100 134 C88 124 112 114 100 102" />
        <path className={styles.wisp} d="M78 142 C70 134 84 126 76 116" />
        <path className={styles.wispLate} d="M122 142 C130 134 116 126 124 116" />
        {POT.map((d) => <path key={d} className={styles.pot} pathLength={1} d={d} />)}
      </svg>
      <p className={styles.name}>{t('name')}</p>
      <p className={styles.slogan}>{t('slogan')}</p>
      <p className={styles.slow}>{t('slow')}</p>
      <span className="sr-only">{t('loading')}</span>
    </div>
  );
}
```

`src/app/[locale]/loading.tsx`:

```tsx
import { Splash } from '@/components/site/splash';

export default function Loading() {
  return <Splash />;
}
```

- [x] **Step 7: Run the tests and look at the loading screen**

Run: `npm run test:e2e`
Expected: all pass.

To see the screen, temporarily add `await new Promise((r) => setTimeout(r, 8000));` to a page under `(site)`, run `npm run dev`, watch it in both themes, then remove the line. Pages are cached, so visitors will rarely see it; that is intended.

- [x] **Step 8: Commit**

```bash
git add -A
git commit -m "feat: add header, bottom bar, footer, error pages and loading screen"
```

---

### Task 6: Home, menu, category, product and about pages

**Files:**
- Create: `src/app/icon.svg`, `public/share.png`, `scripts/share-image.ts`
- Delete: `src/app/favicon.ico` (the Next.js logo)
- Create: `src/components/site/photo.tsx`, `src/features/catalog/components/{price-label,product-tag,photo-gallery,product-row-view,product-row,category-box,category-chips,product-search,variant-list,share-button,list-skeleton}.tsx`
- Create: `src/app/[locale]/(site)/{menu/page,menu/[category]/page,p/[id]/page,about/page}.tsx`
- Modify: `src/app/[locale]/(site)/page.tsx`, `e2e/browse.spec.ts`

**Interfaces:**
- Consumes: `getCatalog`, `text`, `priceSummary`, `searchProducts`, `formatPrice`, `whatsappUrl`, `Link`
- Produces: `<PriceLabel summary>`, `<ProductRowView product>` (no link), `<ProductRow product>`, `<Photo src alt sizes>`

- [x] **Step 1: Add the failing browser tests**

Append to `e2e/browse.spec.ts`:

```ts
test('home shows only categories that have products', async ({ page }) => {
  await page.goto('/');
  const main = page.getByRole('main');
  await expect(main.getByRole('link', { name: 'جاهز على التسوية' })).toBeVisible();
  await expect(main.getByRole('link', { name: 'شوكولاتة وهدايا' })).toBeVisible();
  await expect(main.getByRole('link', { name: 'حلويات', exact: true })).toHaveCount(0);
});

test('category to product, with no invented price', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('main').getByRole('link', { name: 'جاهز على التسوية' }).click();
  await expect(page).toHaveURL(/\/menu\/ready$/);
  await page.getByRole('link', { name: /بسلة وجزر/ }).click();
  await expect(page).toHaveURL(/\/p\/peas-carrots$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('بسلة وجزر');
  await expect(page.getByRole('main')).toContainText('السعر على واتساب');
});

test('search forgives spelling', async ({ page }) => {
  await page.goto('/menu');
  await page.getByRole('searchbox').fill('بسله');
  await expect(page.getByRole('link', { name: /بسلة/ })).toHaveCount(2);
  await page.getByRole('searchbox').fill('زززز');
  await expect(page.getByText('مفيش حاجة بالاسم ده')).toBeVisible();
});

test('a missing product says so', async ({ page }) => {
  await page.goto('/p/does-not-exist');
  await expect(page.getByRole('heading', { name: 'الصفحة دي مش موجودة' })).toBeVisible();
});

test('shared links carry a name and a picture', async ({ page }) => {
  for (const [path, title] of [['/', 'صُنّاع السعادة'], ['/p/peas', 'بسلة']]) {
    await page.goto(path);
    await expect(page.locator('meta[property="og:title"]')).toHaveAttribute('content', title);
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', /share\.png$/);
  }
});

for (const path of ['/', '/menu', '/menu/ready', '/p/names-chocolate', '/about', '/en']) {
  test(`no sideways scroll on a phone: ${path}`, async ({ page }) => {
    await page.goto(path);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });
}
```

Run: `npm run test:e2e`
Expected: 4 of the new tests FAIL. The missing product and the sideways scroll tests already pass, because these addresses still show the not-found page.

- [x] **Step 2: Small pieces**

`src/components/site/photo.tsx`:

```tsx
import { CookingPot } from 'lucide-react';
import Image from 'next/image';

/** Put inside a positioned box with a fixed shape. */
export function Photo({ src, alt, sizes }: { src?: string; alt: string; sizes: string }) {
  if (src) return <Image src={src} alt={alt} fill sizes={sizes} className="object-cover" />;

  return (
    <div className="flex size-full items-center justify-center bg-muted text-primary" aria-hidden="true">
      <CookingPot className="size-1/3" strokeWidth={1.4} />
    </div>
  );
}
```

`src/features/catalog/components/price-label.tsx`:

```tsx
import { useLocale, useTranslations } from 'next-intl';
import { formatPrice } from '@/lib/money';
import type { PriceSummary } from '../rules';
import type { Locale } from '../types';

export function PriceLabel({ summary }: { summary: PriceSummary }) {
  const t = useTranslations('Product');
  const locale = useLocale() as Locale;

  if (summary.kind === 'ask') return <span className="text-muted-foreground">{t('priceOnWhatsapp')}</span>;

  const price = formatPrice(summary.piastres, locale);
  return <span className="font-bold text-primary">{summary.kind === 'from' ? t('from', { price }) : price}</span>;
}
```

`src/features/catalog/components/product-tag.tsx` (the rose pill from the mockup):

```tsx
import { useTranslations } from 'next-intl';
import type { Product } from '../types';

export function ProductTag({ product }: { product: Product }) {
  const t = useTranslations('Product');
  if (!product.soldOut && product.noticeDays === 0) return null;

  return (
    <span className="inline-block rounded-full border border-offer px-2.5 py-0.5 text-xs font-bold text-offer">
      {product.soldOut ? t('soldOut') : t('notice', { days: product.noticeDays })}
    </span>
  );
}
```

`src/features/catalog/components/photo-gallery.tsx`:

```tsx
import { Photo } from '@/components/site/photo';

/** One photo fills the width. With more, the next one peeks in so people know to swipe. */
export function PhotoGallery({ images, name }: { images: string[]; name: string }) {
  const photos = images.length > 0 ? images : [undefined];
  const width = photos.length > 1 ? 'w-[88%]' : 'w-full';

  return (
    <ul className="flex snap-x snap-mandatory gap-2 overflow-x-auto">
      {photos.map((src, index) => (
        <li key={src ?? 'placeholder'}
          className={`relative aspect-[4/3] shrink-0 snap-center overflow-hidden rounded-3xl ${width}`}>
          <Photo src={src} alt={index === 0 ? name : `${name} ${index + 1}`} sizes="(max-width: 768px) 100vw, 768px" />
        </li>
      ))}
    </ul>
  );
}
```

`src/features/catalog/components/product-row-view.tsx`:

```tsx
import { useLocale } from 'next-intl';
import { Photo } from '@/components/site/photo';
import { priceSummary, text } from '../rules';
import type { Locale, Product } from '../types';
import { PriceLabel } from './price-label';
import { ProductTag } from './product-tag';

export function ProductRowView({ product }: { product: Product }) {
  const locale = useLocale() as Locale;
  const name = text(product.name, locale);

  return (
    <div className="flex items-center gap-3 py-3">
      <div className="relative size-22 shrink-0 overflow-hidden rounded-lg">
        <Photo src={product.images[0]} alt={name} sizes="88px" />
      </div>
      <div className="min-w-0">
        <p className="text-base font-bold">{name}</p>
        <p className="text-sm"><PriceLabel summary={priceSummary(product)} /></p>
        <ProductTag product={product} />
      </div>
    </div>
  );
}
```

`src/features/catalog/components/product-row.tsx`:

```tsx
import { Link } from '@/i18n/navigation';
import type { Product } from '../types';
import { ProductRowView } from './product-row-view';

export function ProductRow({ product }: { product: Product }) {
  return (
    <li className="border-b last:border-b-0">
      <Link href={`/p/${product.id}`} className="block">
        <ProductRowView product={product} />
      </Link>
    </li>
  );
}
```

`src/features/catalog/components/category-box.tsx` (the open chocolate box):

```tsx
import { useLocale } from 'next-intl';
import { Photo } from '@/components/site/photo';
import { Link } from '@/i18n/navigation';
import { text } from '../rules';
import type { Category, Locale } from '../types';

export function CategoryBox({ categories }: { categories: Category[] }) {
  const locale = useLocale() as Locale;

  return (
    <ul className="grid grid-cols-2 gap-px overflow-hidden rounded-3xl border border-primary bg-primary/50">
      {categories.map((category) => (
        <li key={category.id} className="bg-card last:odd:col-span-2">
          <Link href={`/menu/${category.id}`} className="flex flex-col items-center gap-2 p-3 text-center">
            <span className="relative block aspect-[4/3] w-full overflow-hidden rounded-lg">
              <Photo src={category.image} alt="" sizes="(max-width: 768px) 50vw, 384px" />
            </span>
            <span className="font-heading text-lg font-bold">{text(category.name, locale)}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
```

`src/features/catalog/components/category-chips.tsx`:

```tsx
import { useLocale, useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { text } from '../rules';
import type { Category, Locale } from '../types';

export function CategoryChips({ categories, current }: { categories: Category[]; current?: string }) {
  const locale = useLocale() as Locale;
  const t = useTranslations('Menu');
  const chip = (active: boolean) =>
    `flex min-h-11 shrink-0 items-center rounded-full border px-4 text-sm font-medium ${
      active ? 'bg-primary text-primary-foreground' : 'bg-card'
    }`;

  return (
    <nav className="flex gap-2 overflow-x-auto py-2">
      <Link href="/menu" className={chip(!current)}>{t('all')}</Link>
      {categories.map((category) => (
        <Link key={category.id} href={`/menu/${category.id}`} className={chip(current === category.id)}>
          {text(category.name, locale)}
        </Link>
      ))}
    </nav>
  );
}
```

`src/features/catalog/components/product-search.tsx`:

```tsx
'use client';

import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { Input } from '@/components/ui/input';
import { searchProducts } from '../rules';
import type { Product } from '../types';
import { ProductRow } from './product-row';

export function ProductSearch({ products }: { products: Product[] }) {
  const t = useTranslations('Menu');
  const [query, setQuery] = useState('');
  const found = searchProducts(products, query);

  return (
    <div>
      <Input type="search" value={query} onChange={(event) => setQuery(event.target.value)}
        placeholder={t('search')} aria-label={t('search')} className="min-h-11" />
      {found.length === 0 ? (
        <p className="py-10 text-center text-muted-foreground">{t('empty')}</p>
      ) : (
        <ul>{found.map((product) => <ProductRow key={product.id} product={product} />)}</ul>
      )}
    </div>
  );
}
```

`src/features/catalog/components/variant-list.tsx`:

```tsx
import { useLocale, useTranslations } from 'next-intl';
import { text } from '../rules';
import type { Locale, Variant } from '../types';
import { PriceLabel } from './price-label';

export function VariantList({ variants }: { variants: Variant[] }) {
  const t = useTranslations('Product');
  const locale = useLocale() as Locale;

  return (
    <section>
      <h2 className="font-heading text-xl font-bold">{t('sizes')}</h2>
      <ul>
        {variants.map((variant) => (
          <li key={variant.id} className="flex justify-between gap-4 border-b py-3 last:border-b-0">
            <span>{text(variant.label, locale)}</span>
            <PriceLabel summary={variant.pricePiastres === null
              ? { kind: 'ask' }
              : { kind: 'exact', piastres: variant.pricePiastres }} />
          </li>
        ))}
      </ul>
    </section>
  );
}
```

`src/features/catalog/components/share-button.tsx`:

```tsx
'use client';

import { Share2 } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { Button } from '@/components/ui/button';

export function ShareButton({ title }: { title: string }) {
  const t = useTranslations('Product');
  const [copied, setCopied] = useState(false);

  async function share() {
    const url = window.location.href;
    if (navigator.share) {
      // Closing the share sheet rejects; that is not an error.
      await navigator.share({ title, url }).catch(() => {});
      return;
    }
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
    } catch {
      // The browsers inside Facebook and similar apps may block both. WhatsApp still works.
      window.location.href = `https://wa.me/?text=${encodeURIComponent(`${title} ${url}`)}`;
    }
  }

  return (
    <Button variant="outline" className="min-h-11" onClick={share}>
      <Share2 className="size-4" aria-hidden="true" />
      <span aria-live="polite">{copied ? t('copied') : t('share')}</span>
    </Button>
  );
}
```

`src/features/catalog/components/list-skeleton.tsx`:

```tsx
import { Skeleton } from '@/components/ui/skeleton';

export function ListSkeleton() {
  return (
    <div className="space-y-3 py-3">
      {[0, 1, 2, 3].map((row) => <Skeleton key={row} className="h-22 w-full" />)}
    </div>
  );
}
```

- [x] **Step 3: Tab icon and share picture**

Clients arrive from links sent on WhatsApp and Facebook, so a link without a picture looks broken. Both pictures reuse the chocolate heart of the loading screen.

`src/app/icon.svg`:

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <rect width="64" height="64" rx="14" fill="#fbf6ec"/>
  <path transform="translate(-21 -1) scale(0.53)" fill="#4a2c1d" stroke="#8a6a1f" stroke-width="6" stroke-linejoin="round"
    d="M100 102 C72 86 52 68 57 46 C62 26 90 24 100 48 C110 24 138 26 143 46 C148 68 128 86 100 102 Z"/>
</svg>
```

`scripts/share-image.ts`:

```ts
import { chromium } from '@playwright/test';

// A browser draws it because Next.js's own image generator does not join Arabic letters reliably.
const html = `<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Aref+Ruqaa:wght@700&family=Tajawal:wght@500&display=block">
<style>
  body { margin: 0; width: 1200px; height: 630px; display: grid; place-content: center; justify-items: center;
         background: #fbf6ec; color: #2b1b14; box-shadow: inset 0 0 0 14px #fbf6ec, inset 0 0 0 17px #8a6a1f; }
  svg { width: 210px; }
  h1 { font: 700 112px/1.5 'Aref Ruqaa'; margin: 0; color: #8a6a1f; }
  p { font: 500 44px/1.5 'Tajawal'; margin: 0; }
</style></head><body>
<svg viewBox="50 24 100 84"><path fill="#4a2c1d" stroke="#8a6a1f" stroke-width="3"
  d="M100 102 C72 86 52 68 57 46 C62 26 90 24 100 48 C110 24 138 26 143 46 C148 68 128 86 100 102 Z"/></svg>
<h1>صُنّاع السعادة</h1><p>حلويات شوكولاتة وأكلات بيتية</p></body></html>`;

async function main() {
  const browser = await chromium.launch({ channel: 'chrome' });
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  await page.setContent(html, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: 'public/share.png' });
  await browser.close();
}

main();
```

```bash
rm src/app/favicon.ico
npx tsx scripts/share-image.ts
```

Open `public/share.png` and show it to the user: the letters must be joined and in Aref Ruqaa.

- [x] **Step 4: Pages**

`src/app/[locale]/(site)/page.tsx`:

```tsx
import { getTranslations } from 'next-intl/server';
import { buttonVariants } from '@/components/ui/button';
import { CategoryBox } from '@/features/catalog/components/category-box';
import { ProductRow } from '@/features/catalog/components/product-row';
import { getCatalog } from '@/features/catalog/queries';
import { Link } from '@/i18n/navigation';
import { whatsappUrl } from '@/lib/site';
import { cn } from '@/lib/utils';

export default async function HomePage() {
  const t = await getTranslations('Home');
  const { categories, products } = await getCatalog();

  return (
    <div className="space-y-8">
      <div className="pt-4 text-center">
        <h1 className="font-heading text-3xl font-bold">{t('slogan')}</h1>
        <p className="text-muted-foreground">{t('tagline')}</p>
      </div>

      <section className="space-y-3">
        <h2 className="font-heading text-2xl font-bold">{t('categories')}</h2>
        <CategoryBox categories={categories} />
      </section>

      <section>
        <h2 className="font-heading text-2xl font-bold">{t('fromKitchen')}</h2>
        <ul>{products.slice(0, 4).map((product) => <ProductRow key={product.id} product={product} />)}</ul>
        <Link href="/menu" className={cn(buttonVariants({ variant: 'outline' }), 'min-h-11 w-full')}>
          {t('seeMenu')}
        </Link>
      </section>

      <section className="rounded-3xl border border-primary bg-card p-5 text-center">
        <h2 className="font-heading text-2xl font-bold">{t('customTitle')}</h2>
        <p className="mb-3 text-muted-foreground">{t('customText')}</p>
        <a href={whatsappUrl(t('customMessage'))} className={cn(buttonVariants(), 'min-h-11')}>
          {t('customButton')}
        </a>
      </section>
    </div>
  );
}
```

`src/app/[locale]/(site)/menu/page.tsx`:

```tsx
import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { CategoryChips } from '@/features/catalog/components/category-chips';
import { ProductSearch } from '@/features/catalog/components/product-search';
import { getCatalog } from '@/features/catalog/queries';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('Menu');
  return { title: t('title') };
}

export default async function MenuPage() {
  const t = await getTranslations('Menu');
  const { categories, products } = await getCatalog();

  return (
    <>
      <h1 className="font-heading text-3xl font-bold">{t('title')}</h1>
      <CategoryChips categories={categories} />
      <ProductSearch products={products} />
    </>
  );
}
```

`src/app/[locale]/(site)/menu/[category]/page.tsx`:

```tsx
import type { Metadata } from 'next';
import { getLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { CategoryChips } from '@/features/catalog/components/category-chips';
import { ListSkeleton } from '@/features/catalog/components/list-skeleton';
import { ProductRow } from '@/features/catalog/components/product-row';
import { getCatalog } from '@/features/catalog/queries';
import { text } from '@/features/catalog/rules';
import type { Locale } from '@/features/catalog/types';

type Props = PageProps<'/[locale]/menu/[category]'>;

export async function generateStaticParams() {
  const { categories } = await getCatalog();
  // Cache Components needs at least one entry, even for an empty database.
  return categories.length ? categories.map(({ id }) => ({ category: id })) : [{ category: '_' }];
}

async function findCategory(params: Props['params']) {
  const { category } = await params;
  const catalog = await getCatalog();
  return { catalog, found: catalog.categories.find((item) => item.id === category) };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { found } = await findCategory(params);
  const locale = (await getLocale()) as Locale;
  return found ? { title: text(found.name, locale) } : {};
}

export default function CategoryPage({ params }: Props) {
  return (
    <Suspense fallback={<ListSkeleton />}>
      <CategoryContent params={params} />
    </Suspense>
  );
}

async function CategoryContent({ params }: Pick<Props, 'params'>) {
  const { catalog, found } = await findCategory(params);
  if (!found) notFound();
  const locale = (await getLocale()) as Locale;

  return (
    <>
      <h1 className="font-heading text-3xl font-bold">{text(found.name, locale)}</h1>
      {found.description ? <p className="text-muted-foreground">{text(found.description, locale)}</p> : null}
      <CategoryChips categories={catalog.categories} current={found.id} />
      <ul>
        {catalog.products
          .filter((product) => product.categoryId === found.id)
          .map((product) => <ProductRow key={product.id} product={product} />)}
      </ul>
    </>
  );
}
```

`src/app/[locale]/(site)/p/[id]/page.tsx`:

```tsx
import type { Metadata } from 'next';
import { getLocale, getTranslations } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { buttonVariants } from '@/components/ui/button';
import { ListSkeleton } from '@/features/catalog/components/list-skeleton';
import { PhotoGallery } from '@/features/catalog/components/photo-gallery';
import { ProductTag } from '@/features/catalog/components/product-tag';
import { ShareButton } from '@/features/catalog/components/share-button';
import { VariantList } from '@/features/catalog/components/variant-list';
import { getCatalog } from '@/features/catalog/queries';
import { text } from '@/features/catalog/rules';
import type { Locale } from '@/features/catalog/types';
import { whatsappUrl } from '@/lib/site';
import { cn } from '@/lib/utils';

type Props = PageProps<'/[locale]/p/[id]'>;

export async function generateStaticParams() {
  const { products } = await getCatalog();
  return products.length ? products.map(({ id }) => ({ id })) : [{ id: '_' }];
}

async function findProduct(params: Props['params']) {
  const { id } = await params;
  const { products } = await getCatalog();
  return products.find((product) => product.id === id);
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const product = await findProduct(params);
  if (!product) return {};
  const locale = (await getLocale()) as Locale;
  const name = text(product.name, locale);
  return { title: name, openGraph: { type: 'website', title: name, images: [product.images[0] ?? '/share.png'] } };
}

export default function ProductPage({ params }: Props) {
  return (
    <Suspense fallback={<ListSkeleton />}>
      <ProductContent params={params} />
    </Suspense>
  );
}

async function ProductContent({ params }: Pick<Props, 'params'>) {
  const product = await findProduct(params);
  if (!product) notFound();
  const locale = (await getLocale()) as Locale;
  const t = await getTranslations('Product');
  const name = text(product.name, locale);

  return (
    <article className="space-y-4">
      <PhotoGallery images={product.images} name={name} />
      <h1 className="font-heading text-3xl font-bold">{name}</h1>
      {product.description ? <p>{text(product.description, locale)}</p> : null}
      <ProductTag product={product} />
      <VariantList variants={product.variants} />
      <div className="flex flex-wrap gap-2">
        <a href={whatsappUrl(t('askMessage', { name }))} className={cn(buttonVariants(), 'min-h-11 flex-1')}>
          {t('ask')}
        </a>
        <ShareButton title={name} />
      </div>
    </article>
  );
}
```

`src/app/[locale]/(site)/about/page.tsx`:

```tsx
import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { buttonVariants } from '@/components/ui/button';
import { site, whatsappUrl } from '@/lib/site';
import { cn } from '@/lib/utils';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('About');
  return { title: t('title') };
}

export default async function AboutPage() {
  const t = await getTranslations('About');
  const nav = await getTranslations('Nav');
  const outline = cn(buttonVariants({ variant: 'outline' }), 'min-h-11');

  return (
    <div className="space-y-4">
      <h1 className="font-heading text-3xl font-bold">{t('title')}</h1>
      <p>{t('story')}</p>
      <p>{t('delivery')}</p>
      <p>{t('payment')}</p>
      <div className="flex flex-wrap gap-2">
        <a href={whatsappUrl()} className={cn(buttonVariants(), 'min-h-11')}>{nav('whatsapp')}</a>
        <a href={site.phoneHref} className={outline}>{t('call')}</a>
        <a href={site.facebook} className={outline}>{t('facebook')}</a>
      </div>
      <p className="text-sm text-muted-foreground">{t('privacy')}</p>
    </div>
  );
}
```

- [x] **Step 5: Run everything**

Run: `npm test && npm run typecheck && npm run lint && npm run test:e2e`
Expected: all pass and the build has no errors.

If the build rejects `generateMetadata` on `/p/[id]` or `/menu/[category]` for reading `params`, this is a Cache Components rule: follow the link in the error message. The fix keeps the titles; do not delete them.

- [x] **Step 6: Look at it**

Run `npm run dev` and check home, menu, a product and about at 375 px wide, in Arabic and English, light and dark. Compare with `Plans/design/DESIGN.md`.

- [x] **Step 7: Commit**

```bash
git add -A
git commit -m "feat: add home, menu, category, product and about pages"
```

---

### Task 7: Storybook for the shared parts

**Files:**
- Create: `.storybook/main.ts`, `.storybook/preview.tsx`, `src/features/catalog/components/product-row-view.stories.tsx`
- Modify: `eslint.config.mjs`

**Interfaces:**
- Consumes: `ProductRowView`, `fontClasses`, messages

- [x] **Step 1: Install**

```bash
npm install -D storybook@11.0.5 @storybook/nextjs-vite@11.0.5 vite @tailwindcss/vite@4.3.3
npm pkg set scripts.storybook="storybook dev -p 6006" scripts.build-storybook="storybook build"
printf '\nstorybook-static/\n' >> .gitignore
```

In `eslint.config.mjs`, add `"storybook-static/**",` inside `globalIgnores([ … ])`. Otherwise `npm run lint` checks Storybook's output and reports hundreds of errors.

- [x] **Step 2: Configure, with language and theme switches**

`.storybook/main.ts`:

```ts
import type { StorybookConfig } from '@storybook/nextjs-vite';
import tailwindcss from '@tailwindcss/vite';

const config: StorybookConfig = {
  framework: '@storybook/nextjs-vite',
  stories: ['../src/**/*.stories.tsx'],
  staticDirs: ['../public'],
  // Storybook does not read next.config.ts, so Tailwind has to be added here too.
  viteFinal: (vite) => ({ ...vite, plugins: [...(vite.plugins ?? []), tailwindcss()] }),
};

export default config;
```

`.storybook/preview.tsx`:

```tsx
import type { Preview } from '@storybook/nextjs-vite';
import { NextIntlClientProvider } from 'next-intl';
import { fontClasses } from '../src/app/fonts';
import '../src/app/globals.css';
import ar from '../src/messages/ar.json';
import en from '../src/messages/en.json';

const preview: Preview = {
  globalTypes: {
    locale: { toolbar: { title: 'Language', items: ['ar', 'en'], dynamicTitle: true } },
    theme: { toolbar: { title: 'Theme', items: ['light', 'dark'], dynamicTitle: true } },
  },
  initialGlobals: { locale: 'ar', theme: 'light' },
  decorators: [
    (Story, context) => {
      const locale = context.globals.locale as 'ar' | 'en';
      const root = document.documentElement;
      root.lang = locale;
      root.dir = locale === 'ar' ? 'rtl' : 'ltr';
      root.classList.add(...fontClasses);
      root.classList.toggle('dark', context.globals.theme === 'dark');

      return (
        <NextIntlClientProvider locale={locale} messages={locale === 'ar' ? ar : en} timeZone="Africa/Cairo">
          <div className="max-w-sm bg-background p-4 font-sans text-foreground">
            <Story />
          </div>
        </NextIntlClientProvider>
      );
    },
  ],
};

export default preview;
```

- [x] **Step 3: Stories (the prices here are fake and exist only in Storybook)**

`src/features/catalog/components/product-row-view.stories.tsx`:

```tsx
import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { sampleCatalog } from '../sample';
import { ProductRowView } from './product-row-view';

const base = sampleCatalog.products[0];
const priced = (pricePiastres: number, id: string) => ({ id, label: { ar: id }, pricePiastres });

const meta: Meta<typeof ProductRowView> = { title: 'Catalog/ProductRow', component: ProductRowView };
export default meta;

type Story = StoryObj<typeof ProductRowView>;

export const NoPrice: Story = { args: { product: base } };
export const OnePrice: Story = { args: { product: { ...base, variants: [priced(12500, 'a')] } } };
export const FromPrice: Story = { args: { product: { ...base, variants: [priced(12500, 'a'), priced(20000, 'b')] } } };
export const SoldOut: Story = { args: { product: { ...base, soldOut: true } } };
export const NeedsNotice: Story = { args: { product: { ...base, noticeDays: 2 } } };
```

- [x] **Step 4: Check it**

Run: `npm run build-storybook && npm run lint`
Expected: both finish with no errors. Then `npm run storybook` and switch language and theme on each story. The background must be cream or cocoa; plain white means Tailwind is not running.

- [x] **Step 5: Commit**

```bash
git add -A
git commit -m "chore: add Storybook for shared catalog parts"
```

---

### Added on 15 December 2026: her real products and prices

The user got her price list from her WhatsApp group before the first deploy, so it went into phase 1. The code blocks above show the first version; the files are right where they differ.

- `src/features/catalog/sample.ts`: 60 products, 58 with her prices, and a new category محاشي. `sample.test.ts` checks ids, categories and a few prices. `npm run seed` copies this menu to MongoDB, so seed only once it is complete enough.
- `product-row-view.tsx`: a product with one size shows it beside the price, for example «140 ج.م · كيلو صافي».
- `category-chips.tsx`: the row starts at the chosen category, because four categories no longer fit on a phone. This is `scroll-initial-target`, checked in Chrome only. Browsers without it start at the first chip.
- `e2e/browse.spec.ts`: 20 tests. New ones cover a product without a price and the chosen chip.
- Questions for her are in [phase-0-content.md](phase-0-content.md), section 2.

---

### Task 8: Preview on a real phone

**Files:** none

- [x] **Step 1: Run the full check**

Run: `npm test && npm run typecheck && npm run lint && npm run test:e2e`
Expected: all pass.

- [x] **Step 2: Check what happens when the database is down**

After a normal `npm run build`, start the site with an address that answers nothing, and stop it again when done:

```bash
MONGODB_URI="mongodb://127.0.0.1:1/x" npm run start
```

Expected: home, menu and product pages still open, because they were built in. Any page that cannot load shows the error page with the WhatsApp button.

Result on 15 December 2026, on this computer:

- All built pages open, in both languages, and clicking between them works.
- A page that has to ask the database shows the error page, with the WhatsApp button and «جرّب تاني». This needed a temporary test page, because the menu is kept from the build.
- When the outage outlasts the menu cache (one day; tested with 5 minutes), home sometimes shows that error page. The other pages kept opening. No page was blank.
- Vercel may keep its cache differently, so this is not proof for the live site.

- [ ] **Step 3: Ask the user before anything leaves this computer**

Pushing and deploying need a clear yes. Remind them once that Vercel's free plan is for non-commercial use (see `technical.md`, section 3).

- [x] **Step 4: Push the branch**

```bash
git push -u origin phase-1-browse
```

- [ ] **Step 5: The user connects the repository in their Vercel dashboard**

- **Before connecting:** `main` has no app in it until this branch is merged, and the first deploy builds `main`.
- **Project name:** type one, for example `sonaa-el-saada`. The repository is called `-`, which does not work as a name.
- **Framework:** Next.js (detected).
- **Environment variables:** `NEXT_PUBLIC_SITE_URL` with the project's full `https://` address, and `MONGODB_URI` if Atlas is ready. Share pictures use the first one. It is fixed when the site is built, so redeploy after changing it.
- **Function region:** Frankfurt, the same as the database. The free plan allows one region and starts with one in the USA.
- **If Atlas is used:** it must accept connections from anywhere (see [phase-0-content.md](phase-0-content.md)). The build reads the menu, so **a database that cannot be reached makes the deploy fail**.

- [ ] **Step 6: Phone check**

Open the preview address on a phone and confirm:

- [ ] First visit is Arabic, right to left
- [ ] English switches and mirrors
- [ ] Light and dark both read well
- [ ] Category, product and WhatsApp link work
- [ ] Nothing scrolls sideways
- [ ] The link sent in a WhatsApp chat shows a picture and the name
- [ ] Opened from inside the Facebook or Messenger app, the WhatsApp and share buttons work

**Phase 1 is done when all seven are ticked.**
