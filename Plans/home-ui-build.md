# Home Page, Step A — New Look: Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Turn the home page into the one described in [HOME_UI.md](HOME_UI.md): a warm welcome, a search that always has an answer, a moving deals slider, four dishes from every category, and her WhatsApp group at the very bottom.

**Architecture:** The page stays a static, cached page. The rules (which four dishes today, what to suggest, which deals are running) are plain functions with tests. Only three parts need JavaScript in the browser: the search, the slider and the "rise into place" effect. Deals and photos are files in the repository until the dashboard exists.

**Tech Stack:** what phase 1 installed, plus `motion` 15.0.3 (the new name of Framer Motion). The photo that grows into the dish page uses React's own `<ViewTransition>`, with no extra library.

**Trial run:** on 18 December 2026 every step below was run from a clean copy of the project in a throwaway folder, on the sample menu. Each "should fail" test failed, and at the end lint, types, 53 unit tests, 44 browser tests and the Storybook build passed. What broke on the way was fixed in this plan. On a simulated slow phone the name showed in about 1.5 seconds and the first photos in about 2. Not tried: the real database, a real phone, Vercel.

**Spec:** [HOME_UI.md](HOME_UI.md), build step A in its section 12. Looks: [design/DESIGN.md](design/DESIGN.md).

## Global Constraints

- Arabic is the default and reads right to left; English is under `/en` and mirrors everything, the slider's direction included.
- Only start and end spacing (`ms-`, `me-`, `ps-`, `pe-`, `start-`, `end-`), never left or right. The one exception is `::view-transition` in task 9, and the comment there says why.
- Every visible word is in `src/messages/ar.json` and `en.json`. Arabic is warm, simple Egyptian.
- Tap targets are at least 44 px (`min-h-11`, `size-11`).
- A dish with a price shows only a real photo of her food, or the gold stamp. AI and Pinterest pictures are for covers and banners only.
- Never call something a deal or "most ordered" when it isn't. A deal without its contents, photo or last day does not show.
- Never invent a price, a weight or a date. Ask her.
- Solid gold buttons mean "order". The group button is outlined.
- With "reduce motion" on, nothing moves by itself.
- The page arrives fully visible. Effects may hide only what is still below the screen.
- Join `buttonVariants()` with other classes through `cn()`.
- No Vercel-only services or packages. Nothing that needs a credit card.
- Secrets stay in `.env.local`. Never open or print it.
- All commands run in Git Bash from the repository root.
- Commit at the end of each task. **Push or deploy only when the user says so.**

## Not in this step

- The dashboard for deals (step B), and real top orders with the tag «الأكتر طلباً» (step C).
- The + button on cards, which needs the cart (phase 3).
- The holiday message, today's dishes and reviews (later phases).
- The menu page keeps its own search and its rows.

## Small differences from HOME_UI.md

| HOME_UI.md | Here | Why |
|---|---|---|
| The group card is the last thing on the home page | It is at the bottom of every page | It sits in the footer, which all pages share |
| The dishes change at midnight, and a deal is gone after its last day | Both can be up to an hour late | The page is cached so it opens fast |
| Results reorder smoothly | New results slide in. Ones that stay just move | Smooth reordering needs a bigger part of Motion, about 10 KB more |
| No words given for "another name" and "only part is hers" | «عندنا منها:» | The user may change it |

## What the user has to provide

| Item | Needed for | Blocks the build? |
|---|---|---|
| How heavy one bag is in عرض الـ5, and its last day | The first deal shows | No. Until then the slider is called «اختيارات من المطبخ» and shows her real photos |
| One chocolate photo without writing, the last day, and whether 350 was the real price before | The second deal shows | No |
| Corrections to the list of other names in `search-words.ts` (task 5) | Better suggestions | No |
| Whether the white cubes are قلقاس | Its photo on the dish | No. The photo waits |
| A yes before `npm run add-photos` (task 11) | Photos on the real menu | Yes, for the photos only: it changes the real database |
| Four real photos of home meals | أكل بيتي stops showing only stamps | No |

## File map

```
scripts/home-photos.ts               cuts and cleans the photos from MEDIA
scripts/add-photos.ts                puts them on the menu in MongoDB
public/photos/                       dishes, covers/, decor/, deals/
src/components/motion/reveal.tsx     rises into place when scrolled to
src/components/site/                 stamp, photo-image, group-card (new); photo, header, footer (changed)
src/features/catalog/
  photos.ts                          which photo belongs to which dish and category
  daily.ts, today.ts                 today in Cairo, and the dishes of the day
  suggest.ts, search-words.ts        what to show when the name isn't found
src/features/deals/                  types, rules, data, source
src/features/home/
  slides.ts                          what goes in the slider
  components/                        welcome, home-search, search-state, slider, dish-card, kitchen-section
src/app/[locale]/(site)/page.tsx     the home page
src/app/[locale]/(site)/deals/[id]/  one deal
e2e/home.spec.ts                     browser tests for all of it
```

---

### Task 1: Photos

The originals stay in `MEDIA`, beside the repository. Only small, cropped copies without location data enter it.

**Files:**
- Create: `scripts/home-photos.ts`, `scripts/add-photos.ts`, `src/features/catalog/photos.ts`, `public/photos/**`
- Modify: `src/features/catalog/sample.ts`, `package.json`, `e2e/browse.spec.ts`
- Test: `src/features/catalog/photos.test.ts`

**Interfaces:**
- Produces: `productPhotos: Record<string, string[]>` and `categoryPhotos: Record<string, string>` from `@/features/catalog/photos`. `Product.images` and `Category.image` are now filled in the sample menu. Files under `/photos/`, `/photos/decor/welcome.jpg`, `/photos/decor/special.jpg` and `/photos/deals/*-poster.jpg`.

- [ ] **Step 1: Branch**

```bash
git switch -c home-ui
```

Expected: `Switched to a new branch 'home-ui'`

- [ ] **Step 2: Write the script that cuts the photos**

The crop numbers were checked by eye on 18 December 2026. They only fit these exact files.

Create `scripts/home-photos.ts`:

```ts
// Cuts, shrinks and cleans the home page photos. Her phone's location data is dropped on the way.
// Run: npx tsx scripts/home-photos.ts "../MEDIA"
import { mkdir } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

type Crop = { left: number; top: number; width: number; height: number };
type Job = { from: string; to: string; crop?: Crop };

const crop = (left: number, top: number, width: number, height: number): Crop => ({ left, top, width, height });

const jobs: Job[] = [
  // Category covers: the four pictures the user chose.
  { from: 'home meal.jpg', to: 'covers/home.jpg', crop: crop(570, 940, 2880, 2160) }, // inside the bowl, so no checkered background
  { from: 'Ready to cook.jpg', to: 'covers/ready.jpg', crop: crop(0, 420, 1200, 900) },
  { from: 'mahshi.jpg', to: 'covers/mahashi.jpg', crop: crop(0, 200, 1000, 750) },
  { from: 'choclete and gifts.jpeg', to: 'covers/chocolate.jpg', crop: crop(60, 230, 1100, 825) },
  // Real photos of her food.
  { from: '1محاش جاهز.jpeg', to: 'mahshi-cabbage.jpg', crop: crop(0, 60, 676, 676) },
  { from: 'محاش جاهز.jpeg', to: 'mahshi-zucchini.jpg', crop: crop(450, 950, 620, 620) },
  { from: 'محاش جاهز.jpeg', to: 'mahshi-pepper.jpg', crop: crop(510, 470, 560, 460) },
  { from: 'fb-peas-and-taro-bags.jpg', to: 'peas.jpg', crop: crop(40, 60, 1030, 720) },
  { from: 'fb-peas-carrots-bags.jpg', to: 'peas-carrots.jpg' },
  { from: 'fb-taro-cubes-bags.jpg', to: 'taro.jpg' },
  { from: 'fb-cored-vegetables-for-mahshi.jpg', to: 'zucchini.jpg', crop: crop(20, 100, 540, 440) },
  { from: 'fb-cored-vegetables-for-mahshi.jpg', to: 'peppers.jpg', crop: crop(640, 130, 440, 360) },
  { from: 'fb-cored-vegetables-for-mahshi.jpg', to: 'potatoes.jpg', crop: crop(510, 310, 350, 290) },
  // Decoration.
  { from: 'fb-cover-brand.jpg', to: 'decor/welcome.jpg', crop: crop(0, 560, 1536, 464) }, // below the writing, which has spelling mistakes
  { from: 'fb-chocolate-brand-box-AI.jpg', to: 'decor/special.jpg', crop: crop(0, 240, 1269, 952) },
  // Her posters, shown when a deal is opened.
  { from: 'عرض الخضار.jpeg', to: 'deals/five-bags-poster.jpg' },
  { from: 'عرض الشوكلاتات.jpeg', to: 'deals/ten-chocolates-poster.jpg' },
];

async function main() {
  const media = process.argv[2];
  if (!media) throw new Error('Give the MEDIA folder, like: npx tsx scripts/home-photos.ts "../MEDIA"');
  for (const { from, to, crop: area } of jobs) {
    const target = path.join('public/photos', to);
    await mkdir(path.dirname(target), { recursive: true });
    // Turned upright first, in its own step, so the crop numbers match what you see.
    const upright = await sharp(path.join(media, from)).rotate().toBuffer();
    const image = area ? sharp(upright).extract(area) : sharp(upright);
    const { width, height, size } = await image
      .resize({ width: 1200, withoutEnlargement: true })
      .jpeg({ quality: 80 })
      .toFile(target);
    console.log(`${to}  ${width}x${height}  ${Math.round(size / 1024)} KB`);
  }
}

main();
```

```bash
npx tsx scripts/home-photos.ts "../MEDIA"
```

Expected: 17 lines, from `covers/home.jpg  1200x900` to `deals/ten-chocolates-poster.jpg`, each under 400 KB.

Open a few of the new files and look at them. `covers/home.jpg` must show no grey and white squares, and `decor/welcome.jpg` must show no writing.

- [ ] **Step 3: Write the failing test**

Create `src/features/catalog/photos.test.ts`:

```ts
import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { categoryPhotos, productPhotos } from './photos';
import { sampleCatalog } from './sample';

describe('photos', () => {
  it('point at files that exist', () => {
    for (const src of [...Object.values(productPhotos).flat(), ...Object.values(categoryPhotos)]) {
      expect(existsSync(`public${src}`), src).toBe(true);
    }
  });

  it('belong to dishes and categories that exist, and reach the built-in menu', () => {
    for (const [id, images] of Object.entries(productPhotos)) {
      expect(sampleCatalog.products.find((product) => product.id === id)?.images, id).toEqual(images);
    }
    for (const [id, image] of Object.entries(categoryPhotos)) {
      expect(sampleCatalog.categories.find((category) => category.id === id)?.image, id).toBe(image);
    }
  });
});
```

```bash
npx vitest run src/features/catalog/photos.test.ts
```

Expected: FAIL, `Cannot find module './photos'`.

- [ ] **Step 4: List the photos and use them in the sample menu**

Create `src/features/catalog/photos.ts`:

```ts
// Real photos of her food, and the covers the user chose. Files are made by scripts/home-photos.ts.
// A dish gets a photo here only after someone has checked that the picture really shows that dish.

export const productPhotos: Record<string, string[]> = {
  'mahshi-cabbage': ['/photos/mahshi-cabbage.jpg'],
  'mahshi-zucchini': ['/photos/mahshi-zucchini.jpg'],
  'mahshi-pepper': ['/photos/mahshi-pepper.jpg'],
  peas: ['/photos/peas.jpg'],
  'peas-carrots': ['/photos/peas-carrots.jpg'],
  zucchini: ['/photos/zucchini.jpg'],
  peppers: ['/photos/peppers.jpg'],
  potatoes: ['/photos/potatoes.jpg'],
};

export const categoryPhotos: Record<string, string> = {
  home: '/photos/covers/home.jpg',
  ready: '/photos/covers/ready.jpg',
  mahashi: '/photos/covers/mahashi.jpg',
  chocolate: '/photos/covers/chocolate.jpg',
};
```

In `src/features/catalog/sample.ts`, replace

```ts
import type { Catalog, Category, Product, Variant } from './types';
```

with

```ts
import { categoryPhotos, productPhotos } from './photos';
import type { Catalog, Category, Product, Variant } from './types';
```

In `src/features/catalog/sample.ts`, replace

```ts
  id, order, name: { ar, en }, hidden: false,
});
```

with

```ts
  id, order, name: { ar, en }, hidden: false, ...(categoryPhotos[id] ? { image: categoryPhotos[id] } : {}),
});
```

In `src/features/catalog/sample.ts`, replace

```ts
images: [], variants,
```

with

```ts
images: productPhotos[id] ?? [], variants,
```

```bash
npx vitest run src/features/catalog/photos.test.ts
```

Expected: 2 tests pass.

- [ ] **Step 5: Write the script for the real menu**

Photos in `sample.ts` do not reach MongoDB, which holds the real menu. This script copies them there. **Do not run it now.** Task 11 does, after the user says yes.

Create `scripts/add-photos.ts`:

```ts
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
```

In `package.json`, replace

```json
    "seed": "tsx
```

with

```json
    "add-photos": "tsx --env-file=.env.local scripts/add-photos.ts",
    "seed": "tsx
```

- [ ] **Step 6: Update the test for shared links**

بسلة has a photo now, so its shared link shows that photo instead of the general one.

In `e2e/browse.spec.ts`, replace

```ts
  for (const [path, title] of [['/', 'صُنّاع السعادة'], ['/p/peas', 'بسلة']]) {
    await page.goto(path);
    await expect(page.locator('meta[property="og:title"]')).toHaveAttribute('content', title);
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', /share\.png$/);
```

with

```ts
  const pages = [['/', 'صُنّاع السعادة', /share\.png$/], ['/p/bechamel', 'بشاميل', /share\.png$/], ['/p/peas', 'بسلة', /peas\.jpg$/]] as const;
  for (const [path, title, picture] of pages) {
    await page.goto(path);
    await expect(page.locator('meta[property="og:title"]')).toHaveAttribute('content', title);
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', picture);
```

- [ ] **Step 7: Check everything**

```bash
npm run lint && npm run typecheck && npm test && npm run test:e2e
```

Expected: no lint or type errors, and all unit and browser tests pass.

- [ ] **Step 8: Commit**

```bash
git add scripts package.json public/photos src e2e
git commit -m "feat: add real food photos and category covers"
```

---

### Task 2: The gold stamp for missing photos

**Files:**
- Create: `src/components/site/stamp.tsx`, `src/components/site/photo-image.tsx`, `e2e/home.spec.ts`
- Modify: `src/components/site/photo.tsx`, `src/messages/ar.json`, `src/messages/en.json`
- Test: `src/features/catalog/components/photo-gallery.test.ts`

**Interfaces:**
- Consumes: `/photos/peas-carrots.jpg` from task 1.
- Produces: `<Stamp />`; `<PhotoImage {...ImageProps} />`, a `next/image` that turns into the stamp if it fails; `<Photo src? alt sizes urgent? className? />` as before, plus `className`. The message `Photo.soon`.

- [ ] **Step 1: Write the failing test**

The stamp has words, so this test now needs the messages.

Replace all of `src/features/catalog/components/photo-gallery.test.ts` with:

```ts
import { NextIntlClientProvider } from 'next-intl';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import messages from '@/messages/ar.json';
import { PhotoGallery } from './photo-gallery';

const intl = { locale: 'ar', messages, timeZone: 'Africa/Cairo', children: null };
const markup = (images: string[]) =>
  renderToStaticMarkup(createElement(NextIntlClientProvider, intl, createElement(PhotoGallery, { images, name: 'بسلة' })));
const photoTags = (images: string[]) => markup(images).match(/<img[^>]*>/g) ?? [];

describe('PhotoGallery', () => {
  it('loads the first photo at once and lets the others wait', () => {
    const [first, second] = photoTags(['/photos/peas.jpg', '/photos/peas-2.jpg']);
    expect(first).toContain('loading="eager"');
    expect(first).toMatch(/fetchpriority="high"/i);
    expect(second).toContain('loading="lazy"');
    expect(second).not.toMatch(/fetchpriority/i);
  });

  it('shows the placeholder when there is no photo', () => {
    expect(photoTags([])).toHaveLength(0);
    expect(markup([])).toContain('الصورة جاية');
  });
});
```

```bash
npx vitest run src/features/catalog/components
```

Expected: FAIL on «الصورة جاية».

- [ ] **Step 2: Add the words**

In `src/messages/ar.json`, add the words just above `"Splash": {`:

```json
  "Photo": { "soon": "الصورة جاية" },
```

In `src/messages/en.json`, add the words just above `"Splash": {`:

```json
  "Photo": { "soon": "Photo coming soon" },
```

- [ ] **Step 3: Draw the stamp**

The words show only when the box is at least 8rem wide, so the small pictures in the menu rows keep just the stamp.

Create `src/components/site/stamp.tsx`:

```tsx
import { useTranslations } from 'next-intl';

/** Her round gold stamp. It stands in for a missing photo, so it is decoration and hidden from screen readers. */
export function Stamp() {
  const t = useTranslations('Photo');

  return (
    <div className="@container size-full bg-[#4a2c1d] text-[#e7c46a]" aria-hidden="true">
      <div className="flex size-full flex-col items-center justify-center gap-1">
        <svg viewBox="0 0 100 100" className="w-4/5 max-w-32 @min-[8rem]:w-3/5">
          <circle cx="50" cy="50" r="45" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" strokeDasharray="0 7.07" />
          <circle cx="50" cy="50" r="39" fill="#2b1b14" stroke="currentColor" strokeWidth="1.2" />
          <g fill="currentColor" textAnchor="middle" className="font-heading text-[19px] font-bold">
            <text x="50" y="47">صُنّاع</text>
            <text x="50" y="68">السعادة</text>
          </g>
        </svg>
        <span className="hidden text-xs font-medium text-[#f1e7d3] @min-[8rem]:block">{t('soon')}</span>
      </div>
    </div>
  );
}
```

Create `src/components/site/photo-image.tsx`:

```tsx
'use client';

import Image, { type ImageProps } from 'next/image';
import { useState } from 'react';
import { Stamp } from './stamp';

/** A photo that turns into her stamp if it cannot load, even when it failed before this script arrived. */
export function PhotoImage({ alt, ...props }: ImageProps) {
  const [failed, setFailed] = useState(false);
  if (failed) return <Stamp />;

  return (
    <Image alt={alt} {...props} onError={() => setFailed(true)}
      ref={(image) => { if (image?.complete && image.naturalWidth === 0) setFailed(true); }} />
  );
}
```

Replace all of `src/components/site/photo.tsx` with:

```tsx
import { PhotoImage } from './photo-image';
import { Stamp } from './stamp';

type Props = { src?: string; alt: string; sizes: string; urgent?: boolean; className?: string };

/** Put inside a positioned box with a fixed shape. `urgent` is for the one big photo at the top of a page. */
export function Photo({ src, alt, sizes, urgent = false, className = '' }: Props) {
  if (!src) return <Stamp />;

  return (
    <PhotoImage src={src} alt={alt} fill sizes={sizes} className={`bg-muted object-cover ${className}`}
      loading={urgent ? 'eager' : 'lazy'} fetchPriority={urgent ? 'high' : undefined} />
  );
}
```

```bash
npx vitest run src/features/catalog/components
```

Expected: 2 tests pass.

- [ ] **Step 4: Test a photo that fails to load**

Create `e2e/home.spec.ts`:

```ts
import { expect, test } from '@playwright/test';

test('a photo that cannot load becomes her stamp', async ({ page }) => {
  await page.route(/_next\/image.*peas-carrots/, (route) => route.abort());
  await page.goto('/p/peas-carrots');
  await expect(page.getByRole('main').getByText('الصورة جاية')).toBeVisible();
});
```

```bash
npm run lint && npm run typecheck && npm test && npm run test:e2e
```

Expected: all pass.

- [ ] **Step 5: Commit**

```bash
git add src e2e
git commit -m "feat: show her gold stamp where a photo is missing"
```

---

### Task 3: Four dishes from every category, on a wider page

**Files:**
- Create: `src/features/catalog/daily.ts`, `src/features/catalog/today.ts`, `src/components/motion/reveal.tsx`, `src/features/home/components/dish-card.tsx`, `src/features/home/components/kitchen-section.tsx`
- Modify: `src/app/[locale]/(site)/page.tsx`, `src/app/[locale]/(site)/layout.tsx`, `src/components/site/header.tsx`, `src/components/site/footer.tsx`, `src/features/catalog/components/category-box.tsx`, both message files, `e2e/browse.spec.ts`
- Test: `src/features/catalog/daily.test.ts`, `e2e/home.spec.ts`

**Interfaces:**
- Consumes: `Photo` with `className` (task 2).
- Produces:
  - `cairoDay(now: Date): string`, like `2026-12-18`
  - `shuffled(products: Product[], seed: string): Product[]`
  - `dailyPicks(products: Product[], seed: string, count = 4): Product[]`
  - `getToday(): Promise<string>` from `@/features/catalog/today`
  - `<Reveal as?="div" | "ul" | "section" each? className?>`
  - `<KitchenSection catalog day />`, `<DishCard product />`

- [ ] **Step 1: Install Motion**

```bash
npm install motion@15.0.3
```

Expected: a few packages added, no errors.

- [ ] **Step 2: Write the failing tests**

Create `src/features/catalog/daily.test.ts`:

```ts
import { describe, expect, it } from 'vitest';
import { cairoDay, dailyPicks, shuffled } from './daily';
import type { Product } from './types';

const dish = (id: string, more: Partial<Product> = {}): Product => ({
  id, categoryId: 'ready', name: { ar: id }, images: [], variants: [], noticeDays: 0, soldOut: false, hidden: false, ...more,
});
const ids = (products: Product[]) => products.map((product) => product.id);
const dishes = Array.from({ length: 12 }, (_, i) => dish(`d${i}`, i < 5 ? { images: [`/d${i}.jpg`] } : {}));

describe('cairoDay', () => {
  it('changes at midnight in Cairo, not in London', () => {
    expect(cairoDay(new Date('2026-12-18T21:59:00Z'))).toBe('2026-12-18');
    expect(cairoDay(new Date('2026-12-18T22:00:00Z'))).toBe('2026-12-19');
    expect(cairoDay(new Date('2026-07-01T21:00:00Z'))).toBe('2026-07-02'); // summer time
  });
});

describe('dailyPicks', () => {
  it('gives everyone the same four on the same day, in any list order', () => {
    const picks = ids(dailyPicks(dishes, '2026-12-18:ready'));
    expect(picks).toHaveLength(4);
    expect(new Set(picks).size).toBe(4);
    expect(ids(dailyPicks([...dishes].reverse(), '2026-12-18:ready'))).toEqual(picks);
  });

  it('changes over a week, and every dish gets its turn within two months', () => {
    const days = Array.from({ length: 60 }, (_, i) => ids(dailyPicks(dishes, `day-${i}:ready`)));
    expect(new Set(days.slice(0, 7).map(String)).size).toBeGreaterThan(3);
    expect(new Set(days.flat()).size).toBe(dishes.length);
  });

  it('starts with two photos when the category has them', () => {
    for (let i = 0; i < 30; i++) {
      const picks = dailyPicks(dishes, `day-${i}`);
      expect(picks.slice(0, 2).every((product) => product.images.length > 0)).toBe(true);
    }
  });

  it('skips sold-out dishes and shows what is left', () => {
    const few = [dish('a'), dish('b', { soldOut: true }), dish('c')];
    expect(ids(dailyPicks(few, 'x')).sort()).toEqual(['a', 'c']);
  });
});

describe('shuffled', () => {
  it('keeps every dish once', () => {
    expect(ids(shuffled(dishes, 'x')).sort()).toEqual(ids(dishes).sort());
  });
});
```

```bash
npx vitest run src/features/catalog/daily.test.ts
```

Expected: FAIL, `Cannot find module './daily'`.

- [ ] **Step 3: Pick the dishes of the day**

Real randomness would give every visitor a different page and could not be cached. The date and the category are the seed instead, so everyone sees the same four until midnight.

Create `src/features/catalog/daily.ts`:

```ts
import type { Product } from './types';

/** The date in Cairo, as 2026-12-18. */
export function cairoDay(now: Date): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Cairo' }).format(now);
}

// A small, well-known hash (FNV-1a). It only has to mix well, not be secret.
function hash(value: string): number {
  let result = 2166136261;
  for (let i = 0; i < value.length; i++) result = Math.imul(result ^ value.charCodeAt(i), 16777619);
  return result >>> 0;
}

/** The same order for the same seed, whatever order the list arrives in. */
export function shuffled(products: Product[], seed: string): Product[] {
  return products
    .map((product) => ({ product, key: hash(`${product.id}:${seed}`) }))
    .sort((a, b) => a.key - b.key || (a.product.id < b.product.id ? -1 : 1))
    .map(({ product }) => product);
}

/** Up to `count` dishes for the day. Sold-out ones are skipped, and the first `count / 2` have a photo if they can. */
export function dailyPicks(products: Product[], seed: string, count = 4): Product[] {
  const mixed = shuffled(products.filter((product) => !product.soldOut), seed);
  const withPhoto = mixed.filter((product) => product.images.length > 0).slice(0, Math.ceil(count / 2));
  return [...withPhoto, ...mixed.filter((product) => !withPhoto.includes(product))].slice(0, count);
}
```

Create `src/features/catalog/today.ts`:

```ts
import { cacheLife } from 'next/cache';
import { cairoDay } from './daily';

/** Today in Cairo. Pages that use it refresh themselves, so a new day shows soon after midnight, within the hour at most. */
export async function getToday(): Promise<string> {
  'use cache';
  cacheLife({ stale: 300, revalidate: 600, expire: 3600 });
  return cairoDay(new Date());
}
```

```bash
npx vitest run src/features/catalog/daily.test.ts
```

Expected: 6 tests pass.

- [ ] **Step 4: Write the effect that lifts sections into place**

Create `src/components/motion/reveal.tsx`:

```tsx
'use client';

import { inView, stagger } from 'motion/react';
import { useAnimate } from 'motion/react-mini';
import { useEffect, useRef, type ReactNode } from 'react';

type Props = { children: ReactNode; className?: string; as?: 'div' | 'ul' | 'section'; each?: boolean };

/**
 * Rises gently into place the first time it scrolls into view. With `each`, its children come one after another.
 * The page arrives fully visible. Only parts still below the screen are hidden, once the script runs, so nothing
 * is ever missing on a slow phone or without JavaScript.
 */
export function Reveal({ children, className, as: Tag = 'div', each = false }: Props) {
  const [scope, animate] = useAnimate<HTMLDivElement & HTMLUListElement>();
  const shown = useRef(false);

  useEffect(() => {
    const root = scope.current;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (shown.current || still || root.getBoundingClientRect().top < window.innerHeight) return;

    const parts = each ? ([...root.children] as HTMLElement[]) : [root];
    const clear = () => parts.forEach((part) => part.removeAttribute('style'));
    for (const part of parts) {
      part.style.opacity = '0';
      part.style.transform = 'translateY(24px)';
    }
    const stop = inView(root, () => {
      shown.current = true;
      animate(parts, { opacity: 1, transform: 'translateY(0px)' },
        { duration: 0.5, ease: [0.22, 1, 0.36, 1], delay: stagger(0.08) }).then(clear);
    }, { amount: 0.15 });

    return () => {
      stop();
      clear();
    };
  }, [animate, each, scope]);

  return <Tag ref={scope} className={className}>{children}</Tag>;
}
```

- [ ] **Step 5: Add the words**

In `src/messages/ar.json`, where `Home` ends, replace

```json
عايز أطلب حاجة مخصوص"
  },
```

with

```json
عايز أطلب حاجة مخصوص",
    "seeAll": "شوف الكل"
  },
```

In `src/messages/en.json`, where `Home` ends, replace

```json
order something special"
  },
```

with

```json
order something special",
    "seeAll": "See all"
  },
```

- [ ] **Step 6: Build the cards and the section**

Create `src/features/home/components/dish-card.tsx`:

```tsx
import { useLocale } from 'next-intl';
import { Photo } from '@/components/site/photo';
import { PriceLabel } from '@/features/catalog/components/price-label';
import { ProductTag } from '@/features/catalog/components/product-tag';
import { priceSummary, text } from '@/features/catalog/rules';
import type { Locale, Product } from '@/features/catalog/types';
import { Link } from '@/i18n/navigation';

export function DishCard({ product }: { product: Product }) {
  const locale = useLocale() as Locale;
  const name = text(product.name, locale);

  return (
    <li>
      <Link href={`/p/${product.id}`}
        className="group flex h-full flex-col overflow-hidden rounded-2xl border bg-card transition-transform active:scale-[0.97] motion-reduce:transition-none">
        <span className="relative block aspect-square overflow-hidden">
          <Photo src={product.images[0]} alt="" sizes="(max-width: 768px) 50vw, 270px"
            className="transition-transform duration-500 group-hover:scale-105 motion-reduce:transition-none" />
        </span>
        <span className="flex flex-col items-start gap-0.5 p-3">
          <span className="font-bold">{name}</span>
          <span className="text-sm"><PriceLabel summary={priceSummary(product)} /></span>
          <ProductTag product={product} />
        </span>
      </Link>
    </li>
  );
}
```

Create `src/features/home/components/kitchen-section.tsx`:

```tsx
import { useLocale, useTranslations } from 'next-intl';
import { Reveal } from '@/components/motion/reveal';
import { dailyPicks } from '@/features/catalog/daily';
import { text } from '@/features/catalog/rules';
import type { Catalog, Locale } from '@/features/catalog/types';
import { Link } from '@/i18n/navigation';
import { DishCard } from './dish-card';

export function KitchenSection({ catalog, day }: { catalog: Catalog; day: string }) {
  const locale = useLocale() as Locale;
  const t = useTranslations('Home');

  return (
    <section className="space-y-6">
      <h2 className="font-heading text-2xl font-bold">{t('fromKitchen')}</h2>
      {catalog.categories.map((category) => {
        const dishes = dailyPicks(
          catalog.products.filter((product) => product.categoryId === category.id), `${day}:${category.id}`);
        if (dishes.length === 0) return null;
        const name = text(category.name, locale);

        return (
          <div key={category.id}>
            <div className="mb-1 flex items-center justify-between gap-3">
              <h3 className="font-heading text-xl font-bold text-primary">{name}</h3>
              <Link href={`/menu/${category.id}`} aria-label={`${t('seeAll')}: ${name}`}
                className="flex min-h-11 items-center text-sm font-medium underline-offset-4 hover:underline">
                {t('seeAll')}
              </Link>
            </div>
            <Reveal as="ul" each className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
              {dishes.map((product) => <DishCard key={product.id} product={product} />)}
            </Reveal>
          </div>
        );
      })}
    </section>
  );
}
```

Replace all of `src/features/catalog/components/category-box.tsx` with:

```tsx
import { useLocale } from 'next-intl';
import { Reveal } from '@/components/motion/reveal';
import { Photo } from '@/components/site/photo';
import { Link } from '@/i18n/navigation';
import { text } from '../rules';
import type { Category, Locale } from '../types';

export function CategoryBox({ categories }: { categories: Category[] }) {
  const locale = useLocale() as Locale;

  return (
    <Reveal as="ul" each className="grid grid-cols-2 gap-px overflow-hidden rounded-3xl border border-primary bg-primary/50 md:grid-cols-4">
      {categories.map((category) => (
        <li key={category.id} className="bg-card max-md:last:odd:col-span-2">
          <Link href={`/menu/${category.id}`}
            className="group flex flex-col items-center gap-2 p-3 text-center transition-transform active:scale-[0.97] motion-reduce:transition-none">
            <span className="relative block aspect-[4/3] w-full overflow-hidden rounded-lg">
              <Photo src={category.image} alt="" sizes="(max-width: 768px) 50vw, 270px"
                className="transition-transform duration-500 group-hover:scale-105 motion-reduce:transition-none" />
            </span>
            <span className="font-heading text-lg font-bold">{text(category.name, locale)}</span>
          </Link>
        </li>
      ))}
    </Reveal>
  );
}
```

- [ ] **Step 7: Make room for a wide page**

Other pages stay in the middle column. The bars follow the wider home page on a computer, and nothing changes on a phone.

In `src/app/[locale]/(site)/layout.tsx`, replace

```tsx
      <main className="mx-auto max-w-3xl px-4">{children}</main>
```

with

```tsx
      {/* Pages sit in the middle column. The home page spans all three, for its banner and wider grids. */}
      <main className="grid grid-cols-[minmax(1rem,1fr)_minmax(0,46rem)_minmax(1rem,1fr)] *:col-start-2">{children}</main>
```

In `src/components/site/header.tsx`, replace

```tsx
mx-auto flex h-14 max-w-3xl
```

with

```tsx
mx-auto flex h-14 max-w-6xl
```

In `src/components/site/footer.tsx`, replace

```tsx
mx-auto mt-10 max-w-3xl
```

with

```tsx
mx-auto mt-10 max-w-6xl
```

- [ ] **Step 8: Put them on the home page**

Replace all of `src/app/[locale]/(site)/page.tsx` with:

```tsx
import { getTranslations } from 'next-intl/server';
import { Reveal } from '@/components/motion/reveal';
import { Photo } from '@/components/site/photo';
import { buttonVariants } from '@/components/ui/button';
import { CategoryBox } from '@/features/catalog/components/category-box';
import { getCatalog } from '@/features/catalog/queries';
import { getToday } from '@/features/catalog/today';
import { KitchenSection } from '@/features/home/components/kitchen-section';
import { whatsappUrl } from '@/lib/site';
import { cn } from '@/lib/utils';

export default async function HomePage() {
  const t = await getTranslations('Home');
  const [catalog, day] = await Promise.all([getCatalog(), getToday()]);

  return (
    <div className="col-span-full! -mt-4">
      <div className="px-4 pt-8 text-center">
        <h1 className="font-heading text-3xl font-bold">{t('slogan')}</h1>
        <p className="text-muted-foreground">{t('tagline')}</p>
      </div>
      <div className="mx-auto max-w-6xl space-y-10 px-4 pt-8">
        <section className="space-y-3">
          <h2 className="font-heading text-2xl font-bold">{t('categories')}</h2>
          <CategoryBox categories={catalog.categories} />
        </section>
        <KitchenSection catalog={catalog} day={day} />
        <Reveal as="section" className="overflow-hidden rounded-3xl border border-primary bg-card text-center md:grid md:grid-cols-2 md:items-center">
          <div className="relative aspect-[4/3]">
            <Photo src="/photos/decor/special.jpg" alt="" sizes="(max-width: 768px) 100vw, 560px" />
          </div>
          <div className="p-5">
            <h2 className="font-heading text-2xl font-bold">{t('customTitle')}</h2>
            <p className="mb-3 text-muted-foreground">{t('customText')}</p>
            <a href={whatsappUrl(t('customMessage'))} className={cn(buttonVariants(), 'min-h-11 px-6')}>
              {t('customButton')}
            </a>
          </div>
        </Reveal>
      </div>
    </div>
  );
}
```

- [ ] **Step 9: Update the browser tests**

«شوف الكل» links carry the category name for screen readers, so the older tests must ask for the exact name.

In `e2e/browse.spec.ts`, replace

```ts
  await expect(main.getByRole('link', { name: 'جاهز على التسوية' })).toBeVisible();
  await expect(main.getByRole('link', { name: 'شوكولاتة وهدايا' })).toBeVisible();
```

with

```ts
  await expect(main.getByRole('link', { name: 'جاهز على التسوية', exact: true })).toBeVisible();
  await expect(main.getByRole('link', { name: 'شوكولاتة وهدايا', exact: true })).toBeVisible();
```

In `e2e/browse.spec.ts`, replace

```ts
  await page.getByRole('main').getByRole('link', { name: 'جاهز على التسوية' }).click();
```

with

```ts
  await page.getByRole('main').getByRole('link', { name: 'جاهز على التسوية', exact: true }).click();
```

Add this at the end of `e2e/home.spec.ts`:

```ts
test('from the kitchen: up to four dishes from every category, with a way to see the rest', async ({ page }) => {
  await page.goto('/');
  const main = page.getByRole('main');
  for (const [name, count] of [['أكل بيتي', 4], ['جاهز على التسوية', 4], ['محاشي', 4], ['شوكولاتة وهدايا', 2]] as const) {
    const group = main.locator('div', { has: page.getByRole('heading', { level: 3, name, exact: true }) }).last().locator('..');
    await expect(group.locator('a[href*="/p/"]'), name).toHaveCount(count);
  }
  await main.getByRole('link', { name: 'شوف الكل: محاشي' }).click();
  await expect(page).toHaveURL(/\/menu\/mahashi$/);
});
```

```bash
npm run lint && npm run typecheck && npm test && npm run test:e2e
```

Expected: all pass.

- [ ] **Step 10: Look at it**

Run `npm run dev` and open the home page at 375 px and at 1280 px: two cards per row on a phone, four on a computer, stamps where there is no photo. Scroll down slowly: each row rises once.

- [ ] **Step 11: Commit**

```bash
git add package.json package-lock.json src e2e
git commit -m "feat: show four dishes from every category on the home page"
```

---

### Task 4: The welcome banner

Plain CSS, because it is the first thing on the screen and must not wait for a script.

**Files:**
- Create: `src/features/home/components/welcome.tsx`
- Modify: `src/app/globals.css`, `src/app/[locale]/(site)/page.tsx`
- Test: the existing «first visit is Arabic» and «no sideways scroll» tests in `e2e/browse.spec.ts`

**Interfaces:**
- Consumes: `/photos/decor/welcome.jpg` (task 1).
- Produces: `<Welcome />`, which holds the page's only `h1` (the slogan). Its bottom padding leaves room for the search bar of task 6.

- [ ] **Step 1: Add the gold shine**

Add this at the end of `src/app/globals.css`:

```css
/* Home page: one gold shine crosses the name as the page opens. */
.gold-shine {
  background: linear-gradient(100deg, #c9a24b 42%, #fff3cf 50%, #c9a24b 58%) 100% 0 / 300% 100%;
  background-clip: text;
  color: transparent;
}
@keyframes shine { from { background-position: 100% 0; } to { background-position: 0 0; } }
@media (prefers-reduced-motion: no-preference) {
  .gold-shine { animation: shine 1.4s 0.3s ease-out both; }
}
```

- [ ] **Step 2: Build the banner**

Create `src/features/home/components/welcome.tsx`:

```tsx
import Image from 'next/image';
import { useTranslations } from 'next-intl';

/** Dark chocolate in both themes, so the gold name always reads well. The search bar sits over its lower edge. */
export function Welcome() {
  const t = useTranslations('Home');
  const meta = useTranslations('Meta');

  return (
    <div className="relative overflow-hidden bg-[#2b1b14] px-4 pt-6 pb-28 text-center text-[#fbf6ec] md:pt-10 md:pb-40">
      <Image src="/photos/decor/welcome.jpg" alt="" width={1200} height={363} loading="eager" fetchPriority="high"
        sizes="100vw" className="absolute inset-x-0 bottom-0 h-3/5 w-full object-cover md:h-2/3" />
      <div className="absolute inset-0 bg-linear-to-b from-[#2b1b14] from-40% to-[#2b1b14]/20" />
      <div className="relative">
        <p className="gold-shine py-1 font-heading text-5xl leading-normal font-bold md:text-6xl md:leading-normal">{meta('title')}</p>
        <h1 className="font-heading text-xl font-bold">{t('slogan')}</h1>
        <p className="text-sm text-[#cdbba8]">{t('tagline')}</p>
      </div>
    </div>
  );
}
```

In `src/app/[locale]/(site)/page.tsx`, replace

```tsx
      <div className="px-4 pt-8 text-center">
        <h1 className="font-heading text-3xl font-bold">{t('slogan')}</h1>
        <p className="text-muted-foreground">{t('tagline')}</p>
      </div>
```

with

```tsx
      <Welcome />
```

In `src/app/[locale]/(site)/page.tsx`, replace

```tsx
import { KitchenSection } from '@/features/home/components/kitchen-section';
```

with

```tsx
import { KitchenSection } from '@/features/home/components/kitchen-section';
import { Welcome } from '@/features/home/components/welcome';
```

```bash
npm run lint && npm run typecheck && npm test && npm run test:e2e
```

Expected: all pass. The first browser test still finds the slogan as the `h1`.

- [ ] **Step 3: Look at it**

At 375 px, Arabic and English, light and dark. The banner is dark chocolate in both themes, the gold name is easy to read, and one shine crosses it.

- [ ] **Step 4: Commit**

```bash
git add src
git commit -m "feat: add the welcome banner"
```

---

### Task 5: What to suggest when the name is not found

The menu page keeps its own simple filter, `searchProducts()`. This is only for the home page.

**Files:**
- Create: `src/features/catalog/suggest.ts`, `src/features/catalog/search-words.ts`
- Modify: `src/features/catalog/rules.ts`
- Test: `src/features/catalog/suggest.test.ts`

**Interfaces:**
- Consumes: `dailyPicks` (task 3).
- Produces:
  - `suggest(catalog: Catalog, text: string, day: string): Suggestion`, where `Suggestion = { kind: 'found' | 'close' | 'related' | 'other'; products: Product[] }`
  - `words(value: string): string[]`, empty when the text has no letters or numbers
  - `distance(a: string, b: string): number`
  - `searchWords: SearchWord[]`

- [ ] **Step 1: Share the spelling cleaner**

In `src/features/catalog/rules.ts`, replace

```ts
function normalize(value: string): string {
```

with

```ts
export function normalize(value: string): string {
```

- [ ] **Step 2: Write the failing tests**

Create `src/features/catalog/suggest.test.ts`:

```ts
import { describe, expect, it } from 'vitest';
import { sampleCatalog } from './sample';
import { searchWords } from './search-words';
import { distance, suggest } from './suggest';

const search = (text: string) => {
  const { kind, products } = suggest(sampleCatalog, text, '2026-12-18');
  return { kind, ids: products.map((product) => product.id) };
};

describe('suggest', () => {
  it('finds a dish by part of its name, in both languages', () => {
    expect(search('بشاميل')).toEqual({ kind: 'found', ids: ['bechamel'] });
    expect(search('كوسه').ids).toContain('mahshi-zucchini');
    expect(search('molokhia')).toEqual({ kind: 'found', ids: ['molokhia', 'molokhia-fresh'] });
  });

  it('does not mind the word order or «ال»', () => {
    expect(search('كوسة محشي').ids).toContain('mahshi-zucchini');
    expect(search('البشاميل').ids).toEqual(['bechamel']);
  });

  it('puts dishes that begin with the word first', () => {
    expect(search('محشي').ids[0]).toBe('mahshi-vine-leaves');
    expect(search('رز').ids).toEqual(['rice', 'rice-kofta']);
  });

  it('adds her other dishes of the same kind', () => {
    expect(search('فراخ')).toEqual({ kind: 'found', ids: ['goulash-chicken', 'shish', 'pane', 'strips'] });
  });

  it('finds everything in a category by its name', () => {
    expect(search('محاشي').kind).toBe('found');
    expect(search('محاشي').ids).toContain('mombar');
  });

  it('forgives a wrong letter', () => {
    expect(search('بشامل')).toEqual({ kind: 'close', ids: ['bechamel'] });
    expect(search('نجريسكو')).toEqual({ kind: 'close', ids: ['negresco'] });
    expect(search('molokhiya').ids).toContain('molokhia');
    expect(search('شكولاته').ids).toContain('names-chocolate');
  });

  it('uses the part it knows', () => {
    expect(search('ملوخية بالأرانب')).toEqual({ kind: 'related', ids: ['molokhia', 'molokhia-fresh'] });
  });

  it('knows other words for her dishes', () => {
    expect(search('مكرونه')).toEqual({ kind: 'related', ids: ['bechamel', 'negresco'] });
    expect(search('عيد ميلاد').ids).toContain('names-chocolate');
  });

  it('offers four ideas from the nearest category when she does not make it', () => {
    const { kind, ids } = search('بيتزا');
    expect(kind).toBe('other');
    expect(ids).toHaveLength(4);
    for (const id of ids) expect(sampleCatalog.products.find((product) => product.id === id)?.categoryId).toBe('home');
  });

  it('never ends on an empty list', () => {
    for (const text of ['زززز', '???', 'sushi', '12345', 'ا', '🍕']) expect(search(text).ids.length, text).toBeGreaterThan(0);
  });
});

describe('distance', () => {
  it('counts letters', () => {
    expect(distance('بشامل', 'بشاميل')).toBe(1);
    expect(distance('abc', 'abc')).toBe(0);
    expect(distance('', 'abc')).toBe(3);
  });
});

describe('the list of other words', () => {
  it('points at dishes and categories that exist', () => {
    for (const { words, products = [], category } of searchWords) {
      for (const id of products) expect(sampleCatalog.products.some((product) => product.id === id), id).toBe(true);
      if (category) expect(sampleCatalog.categories.some((item) => item.id === category), category).toBe(true);
      expect(Boolean(category) || products.length > 0, words[0]).toBe(true);
    }
  });
});
```

```bash
npx vitest run src/features/catalog/suggest.test.ts
```

Expected: FAIL, `Cannot find module`.

- [ ] **Step 3: Write the list of other names**

This is a first draft. Show it to the user and correct it.

Create `src/features/catalog/search-words.ts`:

```ts
// Other words people use. `products` are dishes she makes; `category` is the nearest thing when she doesn't make it.
// Spelling variants (ة/ه, أ/ا) are handled already, so each word is written once. The user may correct this list.

export type SearchWord = { words: string[]; products?: string[]; category?: string };

export const searchWords: SearchWord[] = [
  { words: ['مكرونة', 'باستا', 'pasta', 'macaroni'], products: ['bechamel', 'negresco'] },
  { words: ['أرز', 'rice'], products: ['rice', 'rice-kofta'] },
  { words: ['دولمة', 'يبرق', 'dolma'], products: ['mahshi-vine-leaves', 'vine-leaves'] },
  { words: ['فول', 'fava'], products: ['besara'] },
  { words: ['فراخ', 'دجاج', 'chicken'], products: ['goulash-chicken', 'pane', 'shish', 'strips'] },
  { words: ['لحمة', 'لحم', 'meat', 'beef'], products: ['dawood-basha', 'grill-kofta', 'zucchini-meat', 'potatoes-meat', 'sambousek'] },
  { words: ['مشويات', 'كباب', 'grill', 'bbq', 'kebab'], products: ['grill-kofta', 'shish'] },
  { words: ['صلصة', 'sauce'], products: ['tomato-sauce', 'mahshi-sauce'] },
  { words: ['ثوم', 'garlic'], products: ['garlic-cloves', 'garlic-minced'] },
  { words: ['هدية', 'هدايا', 'عيد ميلاد', 'gift', 'birthday'], products: ['names-chocolate', 'flower-bouquet'] },

  { words: ['بيتزا', 'برجر', 'كريب', 'كشري', 'شاورما', 'pizza', 'burger', 'koshary', 'shawarma'], category: 'home' },
  { words: ['كيك', 'تورتة', 'جاتوه', 'بسكوت', 'حلويات', 'cake', 'dessert', 'biscuit', 'sweets'], category: 'chocolate' },
  { words: ['سلطة', 'salad', 'vegetables'], category: 'ready' },
];
```

- [ ] **Step 4: Write the rules**

Create `src/features/catalog/suggest.ts`:

```ts
import { dailyPicks } from './daily';
import { normalize } from './rules';
import { searchWords } from './search-words';
import type { Catalog, Product } from './types';

/**
 * found: the name matches. close: the spelling was nearly right. related: another word for something she makes, or
 * only part of the text is hers. other: she doesn't make it, so these are ideas. `products` is never empty while the menu has dishes.
 */
export type Suggestion = { kind: 'found' | 'close' | 'related' | 'other'; products: Product[] };

const bare = (word: string) => (word.length > 4 && word.startsWith('ال') ? word.slice(2) : word);

/** The words of a text, ready to compare. Empty when it holds no letters or numbers. */
export function words(value: string): string[] {
  return normalize(value).split(/[^\p{L}\p{N}]+/u).filter(Boolean).map(bare);
}

/** How many letters must be added, dropped or changed to turn one word into the other. */
export function distance(a: string, b: string): number {
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) {
      next[j] = Math.min(next[j - 1] + 1, row[j] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
    row = next;
  }
  return row[b.length];
}

type Match = (wanted: string, word: string) => boolean;

// One or two letters must start the word, or «رز» would find «متفرزة».
const contains: Match = (wanted, word) => word.startsWith(wanted) || (wanted.length > 2 && word.includes(wanted));
// Short words need more care, or «فول» would find «فلفل».
const sounds: Match = (wanted, word) => distance(wanted, word) <= (wanted.length < 4 ? 0 : wanted.length < 6 ? 1 : 2);

const inText = (query: string[], text: string | undefined, match: Match) =>
  Boolean(text) && query.every((wanted) => words(text!).some((word) => match(wanted, word)));
const inName = (query: string[], item: { name: Product['name'] }, match: Match) =>
  inText(query, item.name.ar, match) || inText(query, item.name.en, match);

export function suggest({ categories, products }: Catalog, text: string, day: string): Suggestion {
  const query = words(text);
  const entry = query.length > 0
    ? searchWords.find((item) => item.words.some((word) => words(word).every((part) => query.includes(part))))
    : undefined;
  const isRelated = (product: Product) => Boolean(entry?.products?.includes(product.id));

  if (query.length > 0) {
    const inCategory = new Set(categories.filter((item) => inName(query, item, contains)).map((item) => item.id));
    const named = products.filter((product) => inName(query, product, contains));
    if (named.length > 0 || inCategory.size > 0) {
      // Names that begin with the word come first: «محشي كوسة» before «كوسة متقورة للمحشي».
      const begins = (product: Product) =>
        [product.name.ar, product.name.en ?? ''].some((name) => words(name)[0]?.startsWith(query[0]));
      const rest = products.filter((product) => isRelated(product) || inCategory.has(product.categoryId));
      return { kind: 'found', products: [...new Set([...named.filter(begins), ...named, ...rest])] };
    }

    const related = products.filter(isRelated);
    if (related.length > 0) return { kind: 'related', products: related };

    if (!entry) {
      const close = products.filter((product) => inName(query, product, sounds));
      if (close.length > 0) return { kind: 'close', products: close.slice(0, 6) };
      // «بطاطس محمرة»: not a dish of hers, but one of the words is.
      const partly = products.filter((product) => query.some((word) => word.length > 2 && inName([word], product, contains)));
      if (partly.length > 0) return { kind: 'related', products: partly.slice(0, 6) };
    }
  }

  const nearest = products.filter((product) => product.categoryId === entry?.category);
  return { kind: 'other', products: dailyPicks(nearest.length > 0 ? nearest : products, `${day}:search`) };
}
```

```bash
npx vitest run src/features/catalog/suggest.test.ts
```

Expected: all tests in the file pass.

```bash
npm run lint && npm run typecheck && npm test
```

Expected: all pass.

- [ ] **Step 5: Commit**

```bash
git add src/features/catalog
git commit -m "feat: suggest dishes when a search finds nothing"
```

---

### Task 6: The search bar

The bar on the page and the bar at the top of the screen are **the same input**. A second one would close the phone's keyboard. Being open is part of the address (`/?search`), which is what makes the back button close it, and what keeps the results when someone opens a dish and comes back.

**Files:**
- Create: `src/features/home/components/search-state.ts`, `src/features/home/components/home-search.tsx`
- Modify: `src/features/catalog/components/product-row.tsx`, `src/app/globals.css`, `src/app/[locale]/(site)/page.tsx`, both message files
- Test: `e2e/home.spec.ts`

**Interfaces:**
- Consumes: `suggest`, `words` (task 5), `dailyPicks` (task 3), `<Welcome />` (task 4).
- Produces: `<HomeSearch catalog day ideas />`; `<ProductRow product className? />`; `searchState` with `open()`, `close()`, `isOpen()`.

- [ ] **Step 1: Write the failing tests**

In `e2e/home.spec.ts`, replace

```ts
import { expect, test } from '@playwright/test';
```

with

```ts
import { expect, test, type Page } from '@playwright/test';
```

Add this at the end of `e2e/home.spec.ts`:

```ts
const searchBox = (page: Page) => page.getByRole('main').getByRole('searchbox');

test.describe('search', () => {
  test('moves to the top, finds a dish, and the back button closes it', async ({ page }) => {
    await page.goto('/');
    await searchBox(page).click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await expect.poll(async () => (await searchBox(page).boundingBox())!.y).toBeLessThan(40);
    await expect(searchBox(page)).toBeFocused();

    await searchBox(page).fill('بشاميل');
    const result = page.getByRole('dialog').getByRole('link', { name: /بشاميل/ });
    await expect(result).toHaveCount(1);

    await page.goBack();
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await expect(page).toHaveURL(/\/$/);
  });

  test('covers the whole screen, the two bars and the deals included', async ({ page }) => {
    await page.goto('/');
    // Slowed down, so the tap lands while the bar is still rising. That once left the search half open.
    await page.addStyleTag({ content: '.rise { animation-duration: 20s !important; }' });
    await searchBox(page).click({ force: true });
    await searchBox(page).fill('بيتزا');
    await expect(page.getByRole('dialog').locator('a[href*="/p/"]')).toHaveCount(4);
    const uncovered = await page.evaluate(() => {
      const panel = document.querySelector('[role="dialog"]')!;
      const points = [];
      for (let y = 5; y < window.innerHeight; y += 20) {
        for (let x = 5; x < window.innerWidth; x += 40) {
          if (!panel.contains(document.elementFromPoint(x, y))) points.push([x, y]);
        }
      }
      return points;
    });
    expect(uncovered).toEqual([]);
  });

  test('keeps the results after opening a dish and coming back', async ({ page }) => {
    await page.goto('/');
    await searchBox(page).click();
    await searchBox(page).fill('ملوخية');
    await page.getByRole('dialog').getByRole('link', { name: /ملوخية متفرزة/ }).click();
    await expect(page).toHaveURL(/\/p\/molokhia$/);
    await page.goBack();
    await expect(searchBox(page)).toHaveValue('ملوخية');
    await expect(page.getByRole('dialog').getByRole('link', { name: /ملوخية/ })).toHaveCount(2);
    await page.getByRole('button', { name: 'اقفل البحث' }).click();
    await expect(page.getByRole('dialog')).toHaveCount(0);
  });

  test('offers the nearest dish for a spelling slip, and ideas for something she does not make', async ({ page }) => {
    await page.goto('/');
    await searchBox(page).click();
    await searchBox(page).fill('بشامل');
    await expect(page.getByText('قصدك بشاميل؟')).toBeVisible();
    await searchBox(page).fill('بيتزا');
    const panel = page.getByRole('dialog');
    await expect(panel.getByText('مالقيناش «بيتزا»، بس ممكن يعجبك:')).toBeVisible();
    await expect(panel.locator('a[href*="/p/"]')).toHaveCount(4);
    const ask = await panel.getByRole('link', { name: 'اسأل المطبخ على واتساب' }).getAttribute('href');
    expect(decodeURIComponent(ask!)).toContain('عندكم بيتزا؟');
  });

  test('suggests words before anything is typed, and Esc closes it', async ({ page }) => {
    await page.goto('/');
    await searchBox(page).click();
    const panel = page.getByRole('dialog');
    await expect(panel.getByRole('listitem')).toHaveCount(6);
    await panel.getByRole('listitem').first().getByRole('button').click();
    await expect(panel.locator('a[href*="/p/"]').first()).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(panel).toHaveCount(0);
  });

  test('the Tab key passes over it without opening it', async ({ page }) => {
    await page.goto('/');
    await searchBox(page).focus();
    await page.keyboard.press('Tab');
    await expect(page.getByRole('dialog')).toHaveCount(0);
  });
});
```

```bash
npx playwright test e2e/home.spec.ts --timeout 8000
```

Expected: the new search tests FAIL: the home page has no search box yet.

- [ ] **Step 2: Add the words**

In `src/messages/ar.json`, add the words just above `"Splash": {`:

```json
  "Search": {
    "label": "دور على أكلة أو حلو",
    "try": "جرّب تدور على",
    "found": "{count, plural, one {نتيجة واحدة} two {نتيجتين} few {# نتايج} other {# نتيجة}}",
    "close": "قصدك {name}؟",
    "related": "عندنا منها:",
    "other": "مالقيناش «{query}»، بس ممكن يعجبك:",
    "ask": "اسأل المطبخ على واتساب",
    "askMessage": "أهلاً صناع السعادة، عندكم {query}؟",
    "exit": "اقفل البحث"
  },
```

In `src/messages/en.json`, add the words just above `"Splash": {`:

```json
  "Search": {
    "label": "Search for a dish or a sweet",
    "try": "Try searching for",
    "found": "{count, plural, one {# result} other {# results}}",
    "close": "Did you mean {name}?",
    "related": "We have these:",
    "other": "We don't have \"{query}\", but you may like:",
    "ask": "Ask the kitchen on WhatsApp",
    "askMessage": "Hello Sonaa El Saada, do you have {query}?",
    "exit": "Close search"
  },
```

- [ ] **Step 3: Let a row take a class**

Replace all of `src/features/catalog/components/product-row.tsx` with:

```tsx
import { Link } from '@/i18n/navigation';
import { cn } from '@/lib/utils';
import type { Product } from '../types';
import { ProductRowView } from './product-row-view';

export function ProductRow({ product, className }: { product: Product; className?: string }) {
  return (
    <li className={cn('border-b last:border-b-0', className)}>
      <Link href={`/p/${product.id}`} className="block">
        <ProductRowView product={product} />
      </Link>
    </li>
  );
}
```

- [ ] **Step 4: Add the entrance**

Add this at the end of `src/app/globals.css`:

```css
/* The home search bar rises into place. It moves but never fades, so it cannot go missing if the movement stalls.
   Keep it on the bar itself. A moving box around the bar would trap the open search and stop it covering the screen. */
@keyframes rise { from { translate: 0 1.5rem; } }
@media (prefers-reduced-motion: no-preference) {
  .rise { animation: rise 0.5s 0.15s ease-out backwards; }
}
```

- [ ] **Step 5: Build the search**

Create `src/features/home/components/search-state.ts`:

```ts
// Whether the search is open lives in the address (?search), so the phone's back button closes it,
// and coming back from a dish finds the results still there.

const CHANGED = 'home-search';
const changed = () => window.dispatchEvent(new Event(CHANGED));
let opened = false; // this visit added the address itself, so closing can go back instead of adding another step

export const searchState = {
  subscribe(listener: () => void) {
    window.addEventListener('popstate', listener);
    window.addEventListener(CHANGED, listener);
    return () => {
      window.removeEventListener('popstate', listener);
      window.removeEventListener(CHANGED, listener);
    };
  },
  isOpen: () => new URLSearchParams(window.location.search).has('search'),
  onServer: () => false,
  open() {
    if (searchState.isOpen()) return;
    window.history.pushState(null, '', '?search');
    opened = true;
    changed();
  },
  close() {
    if (opened) {
      opened = false;
      window.history.back(); // fires popstate
    } else {
      window.history.replaceState(null, '', window.location.pathname);
      changed();
    }
  },
};
```

Create `src/features/home/components/home-search.tsx`:

```tsx
'use client';

import { MessageCircle, Search, X } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { useAnimate } from 'motion/react-mini';
import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react';
import { buttonVariants } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ProductRow } from '@/features/catalog/components/product-row';
import { text } from '@/features/catalog/rules';
import { suggest, words } from '@/features/catalog/suggest';
import type { Catalog, Locale } from '@/features/catalog/types';
import { whatsappUrl } from '@/lib/site';
import { cn } from '@/lib/utils';
import { searchState } from './search-state';

type Props = { catalog: Catalog; day: string; ideas: string[] };

export function HomeSearch({ catalog, day, ideas }: Props) {
  const t = useTranslations('Search');
  const open = useSyncExternalStore(searchState.subscribe, searchState.isOpen, searchState.onServer);
  const [query, setQuery] = useState('');
  const [bar, animate] = useAnimate<HTMLFormElement>();
  const panel = useRef<HTMLDivElement>(null);
  const startedAt = useRef(0);

  // The same box moves from the page to the top of the screen. Keeping it is what keeps the phone's keyboard open.
  useLayoutEffect(() => {
    if (!open || !startedAt.current || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const from = startedAt.current - bar.current.getBoundingClientRect().top;
    startedAt.current = 0;
    animate(bar.current, { transform: [`translateY(${from}px)`, 'translateY(0px)'] }, { duration: 0.35, ease: [0.22, 1, 0.36, 1] });
  }, [animate, bar, open]);

  useEffect(() => {
    if (!open) return;
    const root = document.documentElement;
    root.style.overflow = 'hidden';
    return () => { root.style.overflow = ''; };
  }, [open]);

  // Called on a tap and on typing, but not on focus, so the Tab key can pass over the box.
  function show() {
    if (open) return;
    startedAt.current = bar.current.getBoundingClientRect().top;
    searchState.open();
  }

  function leave() {
    setQuery('');
    (document.activeElement as HTMLElement | null)?.blur();
    searchState.close();
  }

  return (
    <div className={cn('relative mx-auto -mt-8 mb-4 h-16 max-w-2xl', open ? 'z-30' : 'z-10')}>
      <div ref={panel} tabIndex={open ? -1 : undefined} role={open ? 'dialog' : undefined} aria-modal={open || undefined} aria-label={open ? t('label') : undefined}
        className={cn(open && 'fixed inset-0 overflow-y-auto overscroll-contain bg-background px-4 pb-10 outline-none')}
        onKeyDown={(event) => { if (open && event.key === 'Escape') leave(); }}
        onBlur={(event) => {
          const next = event.relatedTarget as Node | null;
          if (open && next && !panel.current?.contains(next)) leave();
        }}>
        <form ref={bar} role="search" className={cn('rise relative mx-auto max-w-2xl', open && 'sticky top-0 z-10 flex items-center gap-2 bg-background py-3')}
          onSubmit={(event) => {
            event.preventDefault();
            (document.activeElement as HTMLElement | null)?.blur();
          }}>
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute inset-y-0 start-4 my-auto size-5 text-primary" aria-hidden="true" />
            <Input type="search" name="q" value={query} autoComplete="off" enterKeyHint="search"
              onClick={show} onChange={(event) => { show(); setQuery(event.target.value); }}
              placeholder={t('label')} aria-label={t('label')}
              className="h-14 rounded-full border-primary bg-card ps-12 pe-4 text-base shadow-lg md:text-base dark:bg-card [&::-webkit-search-cancel-button]:hidden" />
          </div>
          {open && (
            <button type="button" onClick={leave} aria-label={t('exit')}
              className="grid size-12 shrink-0 place-items-center rounded-full border bg-card">
              <X className="size-5" aria-hidden="true" />
            </button>
          )}
        </form>
        {open && <Results catalog={catalog} day={day} ideas={ideas} query={query}
          onIdea={(idea) => {
            setQuery(idea);
            panel.current?.focus(); // the tapped word disappears, and the focus must not go with it
          }} />}
      </div>
    </div>
  );
}

function Results({ catalog, day, ideas, query, onIdea }: Props & { query: string; onIdea: (idea: string) => void }) {
  const t = useTranslations('Search');
  const locale = useLocale() as Locale;
  const typed = query.trim();

  if (words(typed).length === 0) {
    return (
      <div className="mx-auto max-w-2xl animate-in fade-in pt-2 motion-reduce:animate-none">
        <p className="mb-3 text-muted-foreground">{t('try')}</p>
        <ul className="flex flex-wrap gap-2">
          {ideas.map((idea) => (
            <li key={idea}>
              <button type="button" onClick={() => onIdea(idea)} className="min-h-11 rounded-full border bg-card px-4 text-sm font-medium">{idea}</button>
            </li>
          ))}
        </ul>
      </div>
    );
  }

  const { kind, products } = suggest(catalog, typed, day);
  return (
    <div className="mx-auto max-w-2xl">
      <p aria-live="polite" className={cn('pt-2 font-bold', kind === 'found' && 'sr-only')}>
        {kind === 'found' ? t('found', { count: products.length }) : t(kind, { query: typed, name: text(products[0].name, locale) })}
      </p>
      <ul>
        {products.map((product) => (
          <ProductRow key={product.id} product={product}
            className="animate-in fade-in slide-in-from-bottom-2 duration-300 motion-reduce:animate-none" />
        ))}
      </ul>
      <a href={whatsappUrl(t('askMessage', { query: typed }))} className={cn(buttonVariants({ variant: 'outline' }), 'mt-4 min-h-11 w-full')}>
        <MessageCircle aria-hidden="true" />{t('ask')}
      </a>
    </div>
  );
}
```

- [ ] **Step 6: Put it on the edge of the banner**

In `src/app/[locale]/(site)/page.tsx`, replace

```tsx
      <Welcome />
```

with

```tsx
      <Welcome />
      <div className="px-4">
        <HomeSearch catalog={catalog} day={day} ideas={ideas} />
      </div>
```

In `src/app/[locale]/(site)/page.tsx`, replace

```tsx
  const t = await getTranslations('Home');
  const [catalog, day] = await Promise.all([getCatalog(), getToday()]);
```

with

```tsx
  const locale = (await getLocale()) as Locale;
  const t = await getTranslations('Home');
  const [catalog, day] = await Promise.all([getCatalog(), getToday()]);
  const ideas = dailyPicks(catalog.products, `${day}:ideas`, 6).map((item) => text(item.name, locale));
```

In `src/app/[locale]/(site)/page.tsx`, replace

```tsx
import { getTranslations } from 'next-intl/server';
```

with

```tsx
import { getLocale, getTranslations } from 'next-intl/server';
```

In `src/app/[locale]/(site)/page.tsx`, replace

```tsx
import { getCatalog } from '@/features/catalog/queries';
import { getToday } from '@/features/catalog/today';
```

with

```tsx
import { dailyPicks } from '@/features/catalog/daily';
import { getCatalog } from '@/features/catalog/queries';
import { text } from '@/features/catalog/rules';
import { getToday } from '@/features/catalog/today';
import type { Locale } from '@/features/catalog/types';
import { HomeSearch } from '@/features/home/components/home-search';
```

```bash
npm run lint && npm run typecheck && npm test && npm run test:e2e
```

Expected: all pass.

- [ ] **Step 7: Look at it**

At 375 px, in both languages and themes. Tap the bar: it glides to the top and covers the top and bottom bars. Try «بشامل», «مكرونة», «بيتزا» and «زززز».

- [ ] **Step 8: Commit**

```bash
git add src e2e
git commit -m "feat: add search with suggestions to the home page"
```

---

### Task 7: Deals

A deal is a few lines in `data.ts` until the dashboard exists. Both of her deals go in now but **wait**: nothing shows until every answer is there. To switch one on later, fill in what its comment asks for, and commit.

**Files:**
- Create: `src/features/deals/types.ts`, `rules.ts`, `data.ts`, `source.ts`, and `src/app/[locale]/(site)/deals/[id]/page.tsx`
- Modify: both message files, `playwright.config.ts`, `e2e/browse.spec.ts`
- Test: `src/features/deals/rules.test.ts`, `e2e/home.spec.ts`

**Interfaces:**
- Consumes: `getToday` (task 3), `Photo` (task 2), posters (task 1).
- Produces:
  - `type Deal`, and `type ReadyDeal` with `contents`, `image` and `lastDay` always present
  - `isReady(deal)`, `isRunning(deal, today)`, `runningDeals(deals, today): ReadyDeal[]`
  - `loadDeals(): Deal[]` from `@/features/deals/source`
  - the page `/deals/[id]`, and the messages `Deals.*` (some are used in task 8)

- [ ] **Step 1: Write the failing test**

Create `src/features/deals/rules.test.ts`:

```ts
import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { deals } from './data';
import { isReady, runningDeals } from './rules';
import type { Deal } from './types';

const ready: Deal = {
  id: 'bars', name: { ar: 'شوكولاتة' }, pricePiastres: 30000,
  contents: { ar: '10 قطع' }, image: '/bars.jpg', lastDay: '2026-12-31',
};

describe('runningDeals', () => {
  it('shows a deal through its last day and not after', () => {
    expect(runningDeals([ready], '2026-12-31')).toHaveLength(1);
    expect(runningDeals([ready], '2027-01-01')).toHaveLength(0);
  });

  it('keeps a deal waiting while anything the client needs is missing', () => {
    for (const missing of ['contents', 'image', 'lastDay'] as const) {
      expect(isReady({ ...ready, [missing]: undefined }), missing).toBe(false);
    }
  });
});

describe('her deals', () => {
  it('have sensible prices, dates and pictures', () => {
    expect(new Set(deals.map((deal) => deal.id)).size).toBe(deals.length);
    for (const deal of deals) {
      expect(Number.isInteger(deal.pricePiastres) && deal.pricePiastres >= 1000, deal.id).toBe(true);
      if (deal.oldPricePiastres) expect(deal.oldPricePiastres, deal.id).toBeGreaterThan(deal.pricePiastres);
      if (deal.lastDay) expect(deal.lastDay, deal.id).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      for (const src of [deal.image, deal.poster]) if (src) expect(existsSync(`public${src}`), src).toBe(true);
    }
  });
});
```

```bash
npx vitest run src/features/deals
```

Expected: FAIL, `Cannot find module`.

- [ ] **Step 2: Write the types, the rules and her deals**

Create `src/features/deals/types.ts`:

```ts
import type { LocalizedText } from '@/features/catalog/types';

export type Deal = {
  id: string;
  name: LocalizedText;
  pricePiastres: number;
  /** Only if she really sold it at this price before. */
  oldPricePiastres?: number;
  /** What the client gets, with the weight or the count. */
  contents?: LocalizedText;
  /** A real photo without writing on it. */
  image?: string;
  /** Her own poster, shown when the deal is opened. */
  poster?: string;
  /** The last day it can be ordered, Cairo time, as 2026-12-31. */
  lastDay?: string;
};

export type ReadyDeal = Deal & Required<Pick<Deal, 'contents' | 'image' | 'lastDay'>>;
```

Create `src/features/deals/rules.ts`:

```ts
import type { Deal, ReadyDeal } from './types';

/** A deal without its contents, photo or last day waits, so a client never sees half an offer. */
export function isReady(deal: Deal): deal is ReadyDeal {
  return Boolean(deal.contents && deal.image && deal.lastDay);
}

/** `today` and `lastDay` are both 2026-12-31, so comparing the text compares the dates. */
export function isRunning(deal: ReadyDeal, today: string): boolean {
  return today <= deal.lastDay;
}

export function runningDeals(deals: Deal[], today: string): ReadyDeal[] {
  return deals.filter(isReady).filter((deal) => isRunning(deal, today));
}
```

Create `src/features/deals/data.ts`:

```ts
import type { Deal } from './types';

// From her posters. A deal shows only when it has `contents`, `image` and `lastDay`.
// What each one is waiting for is written above it. Do not guess the answers: ask her.
export const deals: Deal[] = [
  // Waiting for: how heavy one bag is (goes in `contents`), and the last day.
  {
    id: 'five-bags',
    name: { ar: 'عرض الـ5: خمس أكياس خضار', en: 'Five bags of vegetables' },
    pricePiastres: 18000,
    image: '/photos/taro.jpg',
    poster: '/photos/deals/five-bags-poster.jpg',
  },
  // Waiting for: one photo of the bars without writing on it, the last day, and a yes that 350 was the real price before.
  {
    id: 'ten-chocolates',
    name: { ar: '10 قطع شوكولاتة', en: '10 chocolate bars' },
    pricePiastres: 30000,
    contents: { ar: '10 قطع، سادة أو بالكريسبي المقرمش', en: '10 pieces, plain or with crunchy crispy' },
    poster: '/photos/deals/ten-chocolates-poster.jpg',
  },
];
```

Create `src/features/deals/source.ts`:

```ts
import { deals } from './data';
import type { Deal } from './types';

// Only for the browser tests, which need a deal that never ends. Set by playwright.config.ts.
const testDeals: Deal[] = [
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

/** Every deal, running or not. The dashboard phase swaps this for the database. */
export function loadDeals(): Deal[] {
  return process.env.DEALS_SOURCE === 'test' ? testDeals : deals;
}
```

```bash
npx vitest run src/features/deals
```

Expected: 3 tests pass.

- [ ] **Step 3: Add the words**

In `src/messages/ar.json`, add the words just above `"Splash": {`:

```json
  "Deals": {
    "title": "عروض سخنة",
    "titleNoDeals": "اختيارات من المطبخ",
    "tag": "عرض",
    "was": "بدل {price}",
    "until": "لحد {date}",
    "order": "اطلب العرض",
    "orderMessage": "أهلاً صناع السعادة، عايز أطلب العرض ده: {name}",
    "pause": "وقّف الحركة",
    "play": "شغّل الحركة",
    "poster": "بوستر العرض",
    "ended": "العرض ده خلص"
  },
```

In `src/messages/en.json`, add the words just above `"Splash": {`:

```json
  "Deals": {
    "title": "Hot deals",
    "titleNoDeals": "Picks from the kitchen",
    "tag": "Deal",
    "was": "was {price}",
    "until": "Until {date}",
    "order": "Order this deal",
    "orderMessage": "Hello Sonaa El Saada, I would like this deal: {name}",
    "pause": "Pause",
    "play": "Play",
    "poster": "Deal poster",
    "ended": "This deal has ended"
  },
```

- [ ] **Step 4: Build the page for one deal**

Create `src/app/[locale]/(site)/deals/[id]/page.tsx`:

```tsx
import type { Metadata } from 'next';
import { getFormatter, getLocale, getTranslations } from 'next-intl/server';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { Photo } from '@/components/site/photo';
import { buttonVariants } from '@/components/ui/button';
import { ListSkeleton } from '@/features/catalog/components/list-skeleton';
import { text } from '@/features/catalog/rules';
import { getToday } from '@/features/catalog/today';
import type { Locale } from '@/features/catalog/types';
import { isReady, isRunning } from '@/features/deals/rules';
import { loadDeals } from '@/features/deals/source';
import { Link } from '@/i18n/navigation';
import { formatPrice } from '@/lib/money';
import { whatsappUrl } from '@/lib/site';
import { cn } from '@/lib/utils';

type Props = PageProps<'/[locale]/deals/[id]'>;

const readyDeals = () => loadDeals().filter(isReady);

export function generateStaticParams() {
  const deals = readyDeals();
  return deals.length ? deals.map(({ id }) => ({ id })) : [{ id: '_' }];
}

async function findDeal(params: Props['params']) {
  const { id } = await params;
  return readyDeals().find((deal) => deal.id === id);
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const deal = await findDeal(params);
  if (!deal) return {};
  const name = text(deal.name, (await getLocale()) as Locale);
  return { title: name, openGraph: { type: 'website', title: name, images: [deal.image] } };
}

export default function DealPage({ params }: Props) {
  return (
    <Suspense fallback={<ListSkeleton />}>
      <DealContent params={params} />
    </Suspense>
  );
}

async function DealContent({ params }: Pick<Props, 'params'>) {
  const deal = await findDeal(params);
  if (!deal) notFound();
  const locale = (await getLocale()) as Locale;
  const t = await getTranslations('Deals');
  const home = await getTranslations('Home');
  const format = await getFormatter();
  const name = text(deal.name, locale);
  const running = isRunning(deal, await getToday());
  const [, month, dayOfMonth] = deal.lastDay.split('-').map(Number);
  const weekday = format.dateTime(new Date(`${deal.lastDay}T12:00:00Z`), { weekday: 'long' });

  return (
    <article className="space-y-4">
      <div className="relative aspect-[4/3] overflow-hidden rounded-3xl">
        <Photo src={deal.image} alt={name} urgent sizes="(max-width: 768px) 100vw, 736px" />
      </div>
      <h1 className="font-heading text-3xl font-bold">{name}</h1>
      <p>{text(deal.contents, locale)}</p>
      {running ? (
        <>
          <p className="text-2xl font-bold text-primary">
            {formatPrice(deal.pricePiastres, locale)}
            {deal.oldPricePiastres && (
              <s className="ms-3 text-base font-normal text-muted-foreground">{t('was', { price: formatPrice(deal.oldPricePiastres, locale) })}</s>
            )}
          </p>
          <p className="font-medium text-offer">{t('until', { date: `${weekday} ${dayOfMonth}/${month}` })}</p>
          <a href={whatsappUrl(t('orderMessage', { name }))} className={cn(buttonVariants(), 'min-h-12 w-full text-base')}>{t('order')}</a>
        </>
      ) : (
        <>
          <p className="text-xl font-bold text-offer">{t('ended')}</p>
          <Link href="/menu" className={cn(buttonVariants({ variant: 'outline' }), 'min-h-11 w-full')}>{home('seeMenu')}</Link>
        </>
      )}
      {deal.poster && (
        <Image src={deal.poster} alt={t('poster')} width={1200} height={1250} sizes="(max-width: 768px) 100vw, 736px" className="h-auto w-full rounded-3xl" />
      )}
    </article>
  );
}
```

- [ ] **Step 5: Test it in the browser**

In `playwright.config.ts`, replace

```ts
env: { CATALOG_SOURCE: 'sample' },
```

with

```ts
env: { CATALOG_SOURCE: 'sample', DEALS_SOURCE: 'test' },
```

In `e2e/browse.spec.ts`, replace

```ts
'/p/names-chocolate', '/about', '/en']
```

with

```ts
'/p/names-chocolate', '/about', '/en', '/deals/test-deal']
```

Add this at the end of `e2e/home.spec.ts`:

```ts
test.describe('deals', () => {
  test('a deal shows what is in it, until when, and how to order', async ({ page }) => {
    await page.goto('/deals/test-deal');
    const main = page.getByRole('main');
    await expect(main).toContainText('3 أكياس، الكيس نص كيلو');
    await expect(main).toContainText('100 ج.م');
    await expect(main).toContainText('لحد الخميس 31/12');
    const order = await main.getByRole('link', { name: 'اطلب العرض' }).getAttribute('href');
    expect(decodeURIComponent(order!)).toContain('عرض التجربة');
  });

  test('a finished deal says so and cannot be ordered', async ({ page }) => {
    await page.goto('/deals/old-deal');
    await expect(page.getByText('العرض ده خلص')).toBeVisible();
    await expect(page.getByRole('link', { name: 'اطلب العرض' })).toHaveCount(0);
    await page.goto('/');
    await expect(page.getByText('عرض قديم')).toHaveCount(0);
  });
});
```

```bash
npm run lint && npm run typecheck && npm test && npm run test:e2e
```

Expected: all pass.

- [ ] **Step 6: Commit**

```bash
git add src e2e playwright.config.ts
git commit -m "feat: add deals that end by themselves"
```

---

### Task 8: The slider

In Arabic the next photo comes from the left, so the row moves to the right. English is the mirror image. Dishes fill the free places without the tag «عرض», and with no running deal the title becomes «اختيارات من المطبخ».

**Files:**
- Create: `src/features/home/slides.ts`, `src/features/home/components/slider.tsx`
- Modify: `src/app/globals.css`, `src/app/[locale]/(site)/page.tsx`
- Test: `src/features/home/slides.test.ts`, `e2e/home.spec.ts`

**Interfaces:**
- Consumes: `runningDeals`, `loadDeals` (task 7), `shuffled` (task 3), `PhotoImage` (task 2).
- Produces: `homeSlides(deals, products, day): { deals: ReadyDeal[]; dishes: Product[] }`, `MAX_SLIDES = 8`, `<Slider title slides />`, `type Slide`.

- [ ] **Step 1: Write the failing test**

Create `src/features/home/slides.test.ts`:

```ts
import { describe, expect, it } from 'vitest';
import { sampleCatalog } from '@/features/catalog/sample';
import type { Deal } from '@/features/deals/types';
import { homeSlides, MAX_SLIDES } from './slides';

const deal = (id: string, lastDay: string): Deal => ({
  id, name: { ar: id }, pricePiastres: 10000, contents: { ar: 'كيس' }, image: '/x.jpg', lastDay,
});

describe('homeSlides', () => {
  it('puts running deals first and fills the rest with photographed dishes', () => {
    const { deals, dishes } = homeSlides([deal('old', '2026-12-01'), deal('on', '2026-12-31')], sampleCatalog.products, '2026-12-18');
    expect(deals.map(({ id }) => id)).toEqual(['on']);
    expect(dishes).toHaveLength(MAX_SLIDES - 1);
    expect(dishes.every((product) => product.images.length > 0)).toBe(true);
  });

  it('leaves out sold-out dishes', () => {
    const soldOut = sampleCatalog.products.map((product) => ({ ...product, soldOut: true }));
    expect(homeSlides([], soldOut, '2026-12-18')).toEqual({ deals: [], dishes: [] });
  });
});
```

```bash
npx vitest run src/features/home
```

Expected: FAIL, `Cannot find module './slides'`.

- [ ] **Step 2: Choose the slides**

Create `src/features/home/slides.ts`:

```ts
import { shuffled } from '@/features/catalog/daily';
import type { Product } from '@/features/catalog/types';
import { runningDeals } from '@/features/deals/rules';
import type { Deal, ReadyDeal } from '@/features/deals/types';

export const MAX_SLIDES = 8;

/** Running deals first, then dishes with a real photo, mixed anew each day. */
export function homeSlides(deals: Deal[], products: Product[], day: string): { deals: ReadyDeal[]; dishes: Product[] } {
  const running = runningDeals(deals, day).slice(0, MAX_SLIDES);
  const photographed = products.filter((product) => product.images.length > 0 && !product.soldOut);
  return { deals: running, dishes: shuffled(photographed, `${day}:slides`).slice(0, MAX_SLIDES - running.length) };
}
```

```bash
npx vitest run src/features/home
```

Expected: 2 tests pass.

- [ ] **Step 3: Add the gold glow**

Softer in light mode.

In `src/app/globals.css`, where the light colours start, replace

```css
:root {
```

with

```css
:root {
  --glow: rgb(201 162 75 / 0.22);
```

In `src/app/globals.css`, where the dark colours start, replace

```css

.dark {
```

with

```css

.dark {
  --glow: rgb(201 162 75 / 0.38);
```

- [ ] **Step 4: Build the slider**

`isolate` keeps its layers below the open search. Without it, a deal photo covers the search results.

Create `src/features/home/components/slider.tsx`:

```tsx
'use client';

import { Pause, Play } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { domAnimation, LazyMotion, MotionConfig, useInView, useReducedMotion } from 'motion/react';
import * as m from 'motion/react-m';
import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { PhotoImage } from '@/components/site/photo-image';
import { useDirection } from '@/components/ui/direction';
import { Link } from '@/i18n/navigation';
import { cn } from '@/lib/utils';

export type Slide = { id: string; href: string; image: string; name: string; price: string; oldPrice?: string; deal: boolean };

const REST_MS = 4000;
const AFTER_TOUCH_MS = 8000;
const SWIPE_PX = 40;

/** How far a slide is from the middle, the short way round: 0 is the middle, 1 is the next one, -1 the one before. */
function offset(index: number, active: number, count: number): number {
  const ahead = (((index - active) % count) + count) % count;
  return ahead > count / 2 ? ahead - count : ahead;
}

export function Slider({ title, slides }: { title: string; slides: Slide[] }) {
  const t = useTranslations('Deals');
  // Next comes from the left in Arabic, so the photos move right. English is the mirror image.
  const side = useDirection() === 'rtl' ? -1 : 1;
  const count = slides.length;
  const [{ active, before }, setMove] = useState({ active: 0, before: 0 });
  const [playing, setPlaying] = useState(true);
  const [held, setHeld] = useState(false);
  const [touched, setTouched] = useState(false);
  const stage = useRef<HTMLDivElement>(null);
  const swipe = useRef({ from: 0, moved: false });
  const inView = useInView(stage, { amount: 0.5 });
  const still = useReducedMotion();

  const show = (index: number) => setMove((move) => ({ active: ((index % count) + count) % count, before: move.active }));
  const running = playing && inView && !held && !still && count > 1;

  useEffect(() => {
    if (!running) return;
    const timer = setTimeout(() => {
      setTouched(false);
      setMove((move) => ({ active: (move.active + 1) % count, before: move.active }));
    }, touched ? AFTER_TOUCH_MS : REST_MS);
    return () => clearTimeout(timer);
  }, [running, touched, active, count]);

  function drop(event: PointerEvent) {
    const moved = event.clientX - swipe.current.from;
    if (event.pointerType !== 'mouse') setHeld(false);
    setTouched(true);
    if (Math.abs(moved) < SWIPE_PX) return;
    swipe.current.moved = true; // the click that follows a swipe must not open the slide
    show(active - side * Math.sign(moved));
  }

  const step = offset(active, before, count);

  return (
    <section aria-label={title} className="space-y-3 overflow-x-clip">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4">
        <h2 className="font-heading text-2xl font-bold">{title}</h2>
        {count > 1 && (
          <button type="button" onClick={() => setPlaying(!playing)} aria-label={playing ? t('pause') : t('play')}
            className="grid size-11 place-items-center rounded-full border bg-card motion-reduce:hidden">
            {playing ? <Pause className="size-4" aria-hidden="true" /> : <Play className="size-4" aria-hidden="true" />}
          </button>
        )}
      </div>
      <LazyMotion features={domAnimation} strict>
        <MotionConfig reducedMotion="user" transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}>
          <div ref={stage} className="relative isolate touch-pan-y py-4 select-none"
            onPointerEnter={(event) => { if (event.pointerType === 'mouse') setHeld(true); }}
            onPointerLeave={() => setHeld(false)}
            onPointerDown={(event) => { swipe.current = { from: event.clientX, moved: false }; setHeld(true); }}
            onPointerUp={drop}
            onPointerCancel={() => setHeld(false)}>
            <m.div key={active} aria-hidden="true" initial={{ opacity: 0.5 }} animate={{ opacity: 1 }} transition={{ duration: 1.2 }}
              className="absolute inset-0 bg-[radial-gradient(closest-side,var(--glow),transparent)]" />
            <ul className="grid justify-items-center">
              {slides.map((slide, index) => {
                const place = offset(index, active, count);
                const far = Math.abs(place);
                // A slide that goes round the back jumps instead of flying across the others.
                const jumps = place !== offset(index, before, count) - step;

                return (
                  <m.li key={slide.id} initial={false}
                    animate={{ x: `${side * place * 88}%`, scale: far === 0 ? 1 : far === 1 ? 0.84 : 0.72, opacity: far === 0 ? 1 : far === 1 ? 0.5 : far === 2 ? 0.25 : 0 }}
                    transition={jumps ? { duration: 0 } : undefined}
                    style={{ zIndex: 10 - far }}
                    className={cn('relative col-start-1 row-start-1 aspect-[3/4] w-[62vw] max-w-72', far > 2 && 'pointer-events-none')}>
                    <Link href={slide.href} draggable={false} aria-current={far === 0 || undefined}
                      onFocus={(event) => { if (event.currentTarget.matches(':focus-visible')) { setTouched(true); show(index); } }}
                      onClick={(event) => {
                        if (swipe.current.moved || (far > 0 && event.detail > 0)) event.preventDefault();
                        if (!swipe.current.moved && far > 0) show(index);
                        swipe.current.moved = false;
                      }}
                      className="absolute inset-0 block overflow-hidden rounded-3xl bg-[#4a2c1d] text-[#fbf6ec] shadow-xl">
                      <PhotoImage src={slide.image} alt="" fill sizes="(max-width: 464px) 62vw, 288px" draggable={false}
                        loading={index < 2 ? 'eager' : 'lazy'} className="object-cover" />
                      <span className="absolute inset-0 bg-linear-to-t from-[#2b1b14]/90 via-[#2b1b14]/10 via-50% to-transparent" />
                      {slide.deal && (
                        <span className="absolute start-3 top-3 rounded-full bg-[#a94e5e] px-3 py-1 text-sm font-bold">{t('tag')}</span>
                      )}
                      <span className="absolute inset-x-0 bottom-0 flex flex-col p-4">
                        <span className="font-heading text-xl font-bold">{slide.name}</span>
                        <span className="font-bold text-[#e7c46a]">
                          {slide.price}
                          {slide.oldPrice && <s className="ms-2 text-sm font-normal text-[#fbf6ec]/80">{slide.oldPrice}</s>}
                        </span>
                      </span>
                    </Link>
                  </m.li>
                );
              })}
            </ul>
          </div>
        </MotionConfig>
      </LazyMotion>
    </section>
  );
}
```

- [ ] **Step 5: Put it under the search**

This is the finished home page.

Replace all of `src/app/[locale]/(site)/page.tsx` with:

```tsx
import { getLocale, getTranslations } from 'next-intl/server';
import { Reveal } from '@/components/motion/reveal';
import { Photo } from '@/components/site/photo';
import { buttonVariants } from '@/components/ui/button';
import { CategoryBox } from '@/features/catalog/components/category-box';
import { dailyPicks } from '@/features/catalog/daily';
import { getCatalog } from '@/features/catalog/queries';
import { priceSummary, text } from '@/features/catalog/rules';
import { getToday } from '@/features/catalog/today';
import type { Locale, Product } from '@/features/catalog/types';
import { loadDeals } from '@/features/deals/source';
import { HomeSearch } from '@/features/home/components/home-search';
import { KitchenSection } from '@/features/home/components/kitchen-section';
import { Slider, type Slide } from '@/features/home/components/slider';
import { Welcome } from '@/features/home/components/welcome';
import { homeSlides } from '@/features/home/slides';
import { formatPrice } from '@/lib/money';
import { whatsappUrl } from '@/lib/site';
import { cn } from '@/lib/utils';

export default async function HomePage() {
  const locale = (await getLocale()) as Locale;
  const t = await getTranslations('Home');
  const product = await getTranslations('Product');
  const deal = await getTranslations('Deals');
  const [catalog, day] = await Promise.all([getCatalog(), getToday()]);

  const priceOf = (item: Product): string => {
    const summary = priceSummary(item);
    if (summary.kind === 'ask') return product('priceOnWhatsapp');
    const price = formatPrice(summary.piastres, locale);
    return summary.kind === 'from' ? product('from', { price }) : price;
  };

  const { deals, dishes } = homeSlides(loadDeals(), catalog.products, day);
  const slides: Slide[] = [
    ...deals.map((item) => ({
      id: `deal-${item.id}`, href: `/deals/${item.id}`, image: item.image, deal: true,
      name: text(item.name, locale), price: formatPrice(item.pricePiastres, locale),
      ...(item.oldPricePiastres ? { oldPrice: deal('was', { price: formatPrice(item.oldPricePiastres, locale) }) } : {}),
    })),
    ...dishes.map((item) => ({
      id: item.id, href: `/p/${item.id}`, image: item.images[0], deal: false, name: text(item.name, locale), price: priceOf(item),
    })),
  ];
  const ideas = dailyPicks(catalog.products, `${day}:ideas`, 6).map((item) => text(item.name, locale));

  return (
    <div className="col-span-full! -mt-4">
      <Welcome />
      <div className="px-4">
        <HomeSearch catalog={catalog} day={day} ideas={ideas} />
      </div>
      {slides.length > 0 && <Slider title={deals.length > 0 ? deal('title') : deal('titleNoDeals')} slides={slides} />}
      <div className="mx-auto max-w-6xl space-y-10 px-4 pt-8">
        <section className="space-y-3">
          <h2 className="font-heading text-2xl font-bold">{t('categories')}</h2>
          <CategoryBox categories={catalog.categories} />
        </section>
        <KitchenSection catalog={catalog} day={day} />
        <Reveal as="section" className="overflow-hidden rounded-3xl border border-primary bg-card text-center md:grid md:grid-cols-2 md:items-center">
          <div className="relative aspect-[4/3]">
            <Photo src="/photos/decor/special.jpg" alt="" sizes="(max-width: 768px) 100vw, 560px" />
          </div>
          <div className="p-5">
            <h2 className="font-heading text-2xl font-bold">{t('customTitle')}</h2>
            <p className="mb-3 text-muted-foreground">{t('customText')}</p>
            <a href={whatsappUrl(t('customMessage'))} className={cn(buttonVariants(), 'min-h-11 px-6')}>
              {t('customButton')}
            </a>
          </div>
        </Reveal>
      </div>
    </div>
  );
}
```

- [ ] **Step 6: Test it in the browser**

Add this at the end of `e2e/home.spec.ts`:

```ts
const slider = (page: Page, name = 'عروض سخنة') => page.getByRole('region', { name });
const middle = (page: Page) => page.getByRole('region').locator('li:has([aria-current="true"])');
const centreX = async (page: Page, text: string) => {
  const box = (await page.getByRole('region').locator('li', { hasText: text }).boundingBox())!;
  return box.x + box.width / 2;
};

test.describe('slider', () => {
  for (const [path, name, side] of [['/', 'عروض سخنة', 1], ['/en', 'Hot deals', -1]] as const) {
    test(`moves by itself, to the ${side === 1 ? 'right in Arabic' : 'left in English'}`, async ({ page }) => {
      await page.goto(path);
      const deal = path === '/' ? 'عرض التجربة' : 'Test deal';
      await expect(slider(page, name)).toBeVisible();
      await expect(middle(page)).toContainText(deal);
      const start = await centreX(page, deal);
      await expect(middle(page)).not.toContainText(deal, { timeout: 7000 });
      await expect.poll(async () => side * ((await centreX(page, deal)) - start)).toBeGreaterThan(100);
    });
  }

  test('stops with the button', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'وقّف الحركة' }).click();
    await page.waitForTimeout(5500);
    await expect(middle(page)).toContainText('عرض التجربة');
    await expect(page.getByRole('button', { name: 'شغّل الحركة' })).toBeVisible();
  });

  test('stays still for people who turn movement off', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    await page.waitForTimeout(5500);
    await expect(middle(page)).toContainText('عرض التجربة');
  });

  test('follows a swipe, and a tap on the middle photo opens it', async ({ page }) => {
    await page.goto('/');
    const box = (await middle(page).boundingBox())!;
    const y = box.y + box.height / 3;
    await page.mouse.move(box.x + 60, y);
    await page.mouse.down();
    await page.mouse.move(box.x + 180, y, { steps: 5 });
    await page.mouse.up();
    await expect(page).toHaveURL(/\/$/);
    await expect(middle(page)).not.toContainText('عرض التجربة');

    const name = await middle(page).locator('.font-heading').innerText();
    await page.waitForTimeout(800);
    await middle(page).getByRole('link').click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(name);
  });
});

test('name, dishes and deal show before the scripts arrive', async ({ page }) => {
  await page.route(/_next\/static\/.*\.js/, (route) => route.abort());
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await expect(searchBox(page)).toBeVisible();
  await expect(middle(page)).toContainText('عرض التجربة');
  const dish = page.getByRole('main').locator('li a[href*="/p/"]').last();
  await dish.scrollIntoViewIfNeeded();
  expect(await dish.evaluate((el) => getComputedStyle(el.parentElement!).opacity)).toBe('1');
});
```

```bash
npm run lint && npm run typecheck && npm test && npm run test:e2e
```

Expected: all pass.

- [ ] **Step 7: Look at it**

At 375 px and 1280 px, both languages, both themes: one big photo with a piece of its neighbours on a phone, five photos on a computer.

- [ ] **Step 8: Commit**

```bash
git add src e2e
git commit -m "feat: add the moving deals slider"
```

---

### Task 9: A photo that grows into its dish page

Two things about this broke in the trial, and both are easy to undo by accident:

1. **The card needs `prefetch`.** This site preloads only the empty shell of a page. The photo then has nothing to grow into, and the effect silently never runs.
2. **The `left: 0` line in the CSS is needed for Arabic.** React makes the moving layer zero wide, and on a right-to-left page that puts it at the right edge. The photo then disappears for a third of a second. English looks fine without it.

It does not run on the back button. That is how React works, not a bug.

**Files:**
- Modify: `src/features/home/components/dish-card.tsx`, `src/features/catalog/components/photo-gallery.tsx`, `src/app/[locale]/(site)/p/[id]/page.tsx`, `src/app/globals.css`
- Test: `e2e/home.spec.ts`, `src/features/catalog/components/photo-gallery.test.ts`

**Interfaces:**
- Consumes: `<DishCard />` (task 3).
- Produces: `<PhotoGallery id images name />`. The `id` is new.

- [ ] **Step 1: Write the failing test**

Add this at the end of `e2e/home.spec.ts`:

```ts
for (const path of ['/', '/en']) {
  test(`a dish photo grows into the dish page: ${path}`, async ({ page }) => {
    // Stops the movement halfway, so there is time to look at it.
    await page.addInitScript(() => {
      const start = Document.prototype.startViewTransition;
      Document.prototype.startViewTransition = function (update) {
        const transition = start.call(this, update);
        transition.ready.then(() => {
          const moves = document.getAnimations().filter(({ effect }) => (effect as KeyframeEffect).pseudoElement?.includes('dish-'));
          for (const move of moves) {
            move.pause();
            move.currentTime = 120;
          }
          document.documentElement.dataset.halfway = String(moves.length > 0);
        });
        return transition;
      };
    });
    await page.goto(path);
    const card = page.getByRole('main').locator('ul.grid-cols-2 a[href*="/p/"]:has(img)').first();
    const fetched = page.waitForResponse((response) => response.url().includes('/p/') && response.url().includes('_rsc'));
    await card.scrollIntoViewIfNeeded();
    await fetched;
    await page.waitForTimeout(800);
    await card.click();
    await expect(page.locator('html')).toHaveAttribute('data-halfway', 'true');
    // An empty area makes a picture file of about 1 KB. A photo makes a far bigger one.
    const picture = await page.screenshot({ clip: { x: 60, y: 140, width: 200, height: 100 } });
    expect(picture.length).toBeGreaterThan(20_000);
  });
}
```

```bash
npx playwright test -g "grows into" --timeout 10000
```

Expected: 2 tests FAIL: `data-halfway` is never set.

- [ ] **Step 2: Give both photos the same name**

Replace all of `src/features/home/components/dish-card.tsx` with:

```tsx
import { useLocale } from 'next-intl';
import { ViewTransition } from 'react';
import { Photo } from '@/components/site/photo';
import { PriceLabel } from '@/features/catalog/components/price-label';
import { ProductTag } from '@/features/catalog/components/product-tag';
import { priceSummary, text } from '@/features/catalog/rules';
import type { Locale, Product } from '@/features/catalog/types';
import { Link } from '@/i18n/navigation';

export function DishCard({ product }: { product: Product }) {
  const locale = useLocale() as Locale;
  const name = text(product.name, locale);

  return (
    <li>
      {/* The whole dish page is fetched early. With only its shell, the photo would have nothing to grow into. */}
      <Link href={`/p/${product.id}`} prefetch
        className="group flex h-full flex-col overflow-hidden rounded-2xl border bg-card transition-transform active:scale-[0.97] motion-reduce:transition-none">
        <ViewTransition name={`dish-${product.id}`} share="grow" default="none">
          <span className="relative block aspect-square overflow-hidden">
            <Photo src={product.images[0]} alt="" sizes="(max-width: 768px) 50vw, 270px"
              className="transition-transform duration-500 group-hover:scale-105 motion-reduce:transition-none" />
          </span>
        </ViewTransition>
        <span className="flex flex-col items-start gap-0.5 p-3">
          <span className="font-bold">{name}</span>
          <span className="text-sm"><PriceLabel summary={priceSummary(product)} /></span>
          <ProductTag product={product} />
        </span>
      </Link>
    </li>
  );
}
```

Replace all of `src/features/catalog/components/photo-gallery.tsx` with:

```tsx
import { ViewTransition } from 'react';
import { Photo } from '@/components/site/photo';

/** One photo fills the width. With more, the next one peeks in so people know to swipe. */
export function PhotoGallery({ id, images, name }: { id: string; images: string[]; name: string }) {
  const photos = images.length > 0 ? images : [undefined];
  const width = photos.length > 1 ? 'w-[88%]' : 'w-full';

  return (
    <ul className="flex snap-x snap-mandatory gap-2 overflow-x-auto">
      {photos.map((src, index) => (
        <li key={src ?? 'placeholder'}
          className={`relative aspect-[4/3] shrink-0 snap-center overflow-hidden rounded-3xl ${width}`}>
          {/* The first photo has the same name as the one on the home page card, so it grows out of it. */}
          <ViewTransition name={index === 0 ? `dish-${id}` : undefined} share="grow" default="none">
            <span className="absolute inset-0 block">
              <Photo src={src} alt={index === 0 ? name : `${name} ${index + 1}`} urgent={index === 0}
                sizes="(max-width: 768px) 100vw, 768px" />
            </span>
          </ViewTransition>
        </li>
      ))}
    </ul>
  );
}
```

In `src/app/[locale]/(site)/p/[id]/page.tsx`, replace

```tsx
<PhotoGallery images={product.images} name={name} />
```

with

```tsx
<PhotoGallery id={product.id} images={product.images} name={name} />
```

In `src/features/catalog/components/photo-gallery.test.ts`, replace

```ts
createElement(PhotoGallery, { images, name: 'بسلة' })
```

with

```ts
createElement(PhotoGallery, { id: 'peas', images, name: 'بسلة' })
```

- [ ] **Step 3: Style the movement**

Add this at the end of `src/app/globals.css`:

```css
/* A dish photo grows from its card into the dish page. React makes this layer zero wide, and on a right-to-left page
   that puts it at the right edge, with the photo off the screen. "left" is correct here: the browser measures from it. */
::view-transition { left: 0; right: auto; }
::view-transition-group(.grow) {
  animation-duration: 350ms;
  animation-timing-function: cubic-bezier(0.22, 1, 0.36, 1);
  border-radius: 1.5rem;
  overflow: clip;
}
::view-transition-old(.grow), ::view-transition-new(.grow) { height: 100%; object-fit: cover; }
@media (prefers-reduced-motion: reduce) {
  ::view-transition-group(*), ::view-transition-old(*), ::view-transition-new(*) { animation: none !important; }
}
```

```bash
npm run lint && npm run typecheck && npm test && npm run test:e2e
```

Expected: all pass.

- [ ] **Step 4: Commit**

```bash
git add src e2e
git commit -m "feat: grow a dish photo into its page"
```

---

### Task 10: Her WhatsApp group

**Files:**
- Create: `src/components/site/group-card.tsx`
- Modify: `src/lib/site.ts`, `src/components/site/footer.tsx`, both message files
- Test: `e2e/home.spec.ts`

**Interfaces:**
- Produces: `site.group: string` (empty hides the card), `<GroupCard />`.

- [ ] **Step 1: Write the failing test**

Add this at the end of `e2e/home.spec.ts`:

```ts
test('the group invite is the last thing on the page', async ({ page }) => {
  await page.goto('/');
  const links = page.getByRole('contentinfo').getByRole('link');
  await expect(links.last()).toHaveText('ادخل الجروب');
  await expect(links.last()).toHaveAttribute('href', /^https:\/\/chat\.whatsapp\.com\//);
});
```

```bash
npx playwright test -g "group invite"
```

Expected: FAIL: the last link is still Facebook.

- [ ] **Step 2: Add the link and the words**

In `src/lib/site.ts`, replace

```ts
  facebook: 'https://www.facebook.com/profile.php?id=61578144632708',
```

with

```ts
  facebook: 'https://www.facebook.com/profile.php?id=61578144632708',
  /** Her WhatsApp group. Leave it empty to hide the card, for example if she resets the link. */
  group: 'https://chat.whatsapp.com/EhCbfvDdlUUAJnQ5xx6UCa',
```

In `src/messages/ar.json`, add the words just above `"Splash": {`:

```json
  "Group": { "title": "انضم لجروب صُنّاع السعادة", "text": "عشان توصلك العروض والأصناف الجديدة", "button": "ادخل الجروب", "note": "أعضاء الجروب بيشوفوا رقمك" },
```

In `src/messages/en.json`, add the words just above `"Splash": {`:

```json
  "Group": { "title": "Join our WhatsApp group", "text": "Get new deals and new dishes", "button": "Join the group", "note": "Group members can see your number" },
```

- [ ] **Step 3: Build the card**

Create `src/components/site/group-card.tsx`:

```tsx
import { Users } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { buttonVariants } from '@/components/ui/button';
import { site } from '@/lib/site';
import { cn } from '@/lib/utils';

/** Outlined on purpose: solid gold means "order", and an address must never be sent to the group by mistake. */
export function GroupCard() {
  const t = useTranslations('Group');
  if (!site.group) return null;

  return (
    <div className="mx-auto mt-4 max-w-2xl rounded-3xl border border-dashed border-primary p-5 text-center">
      <Users className="mx-auto size-7 text-primary" aria-hidden="true" />
      <p className="mt-1 font-heading text-xl font-bold text-foreground">{t('title')}</p>
      <p>{t('text')}</p>
      <a href={site.group} className={cn(buttonVariants({ variant: 'outline' }), 'my-3 min-h-11 border-primary px-6')}>{t('button')}</a>
      <p className="text-xs">{t('note')}</p>
    </div>
  );
}
```

Replace all of `src/components/site/footer.tsx` with:

```tsx
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { site, whatsappUrl } from '@/lib/site';
import { GroupCard } from './group-card';

const link = 'flex min-h-11 min-w-11 items-center underline-offset-4 hover:underline';

export function Footer() {
  const t = useTranslations('About');
  const nav = useTranslations('Nav');

  return (
    <footer className="mx-auto mt-10 max-w-6xl border-t px-4 py-6 text-sm text-muted-foreground">
      <p>{t('delivery')}</p>
      <div className="flex flex-wrap gap-x-5">
        <Link href="/about" className={link}>{nav('about')}</Link>
        <a href={whatsappUrl()} className={link}>{nav('whatsapp')}</a>
        <a href={site.phoneHref} className={link}><bdi dir="ltr">{site.phoneDisplay}</bdi></a>
        <a href={site.facebook} className={link}>{t('facebook')}</a>
      </div>
      <GroupCard />
    </footer>
  );
}
```

```bash
npm run lint && npm run typecheck && npm test && npm run test:e2e
```

Expected: all pass.

- [ ] **Step 4: Check that an empty link hides it**

Set `group: ''` in `src/lib/site.ts`, look at the home page with `npm run dev`, then put the link back.

- [ ] **Step 5: Commit**

```bash
git add src e2e
git commit -m "feat: invite clients to the WhatsApp group"
```

---

### Task 11: Rules, real photos and the last look

**Files:**
- Modify: `.claude/CLAUDE.md`, `CLAUDE.md`, `Plans/design/DESIGN.md`

**Interfaces:**
- Consumes: everything above.

- [ ] **Step 1: Tell the next session about it**

In `.claude/CLAUDE.md`, replace

```markdown
| `Plans/idea.md` | What the site does, and the wording |
```

with

```markdown
| `Plans/idea.md` | What the site does, and the wording |
| `Plans/HOME_UI.md` | The home page. It wins over the other plans there |
```

In `Plans/design/DESIGN.md`, replace

```markdown
## Motion & Micro-interaction
```

with

```markdown
## Motion & Micro-interaction

The home page is livelier than the rest. [HOME_UI.md](../HOME_UI.md), section 7, wins there.
```

In `CLAUDE.md`, replace

```markdown
### Interface parts
```

with

```markdown
### The home page

`Plans/HOME_UI.md` says what it does, `Plans/home-ui-build.md` how it was built.

- `getToday()` (`features/catalog/today.ts`) is the date in Cairo, cached for minutes. Any page that uses it refreshes itself, up to an hour late. `dailyPicks()` uses the date as a seed, so everyone sees the same dishes that day.
- Deals are in `features/deals/data.ts` by hand. One without `contents`, `image` and `lastDay` does not show. `DEALS_SOURCE=test` swaps in test deals, for Playwright only.
- Photos: `features/catalog/photos.ts` says which photo belongs to which dish. It feeds the sample menu, and `npm run add-photos` copies it to MongoDB, but only to dishes that have no photo yet. To change or remove a photo after that, edit `images` in MongoDB. Category pictures are replaced on every run. Deploy the photo files first; the site shows the new photos within about an hour.
- The open search is part of the address (`/?search`), through `search-state.ts`.
- The photo that grows into a dish page needs `prefetch` on the card, and `::view-transition { left: 0 }` in `globals.css` for Arabic.

### Interface parts
```

- [ ] **Step 2: Run every check**

```bash
npm run lint && npm run typecheck && npm test && npm run build-storybook && npm run test:e2e
```

Expected: no errors, 12 unit test files pass, Storybook builds, and all browser tests pass.

- [ ] **Step 3: Commit**

```bash
git add .claude/CLAUDE.md CLAUDE.md Plans/design/DESIGN.md
git commit -m "docs: describe the new home page"
```

- [ ] **Step 4: Put the photos on the real menu**

**Ask the user first.** This changes the real database. It only adds photos: a dish that has photos keeps them, but a category picture is replaced.

```bash
npm run add-photos
```

Expected: `Photos added to 8 dishes and 4 categories.` The menu is cached for about an hour, so restart `npm run dev` to see them at once. This script was **not tried on a real database** in the trial.

- [ ] **Step 5: Look at the whole page**

With `npm run dev`, at 375 px and at 1280 px, in Arabic and English, light and dark:

- [ ] The welcome, the search bar and the top of a slide are all on the first phone screen.
- [ ] The slider moves right in Arabic and left in English. Touching it stops it, and so does the pause button.
- [ ] Every category with dishes shows up to four, and nothing scrolls sideways.
- [ ] The group card is the last thing on the page and does not look like an order button.
- [ ] With "reduce motion" on (Chrome DevTools, Rendering tab), nothing moves by itself.
- [ ] On a real phone: the keyboard stays open when the search glides up, swiping the slider feels right, and scrolling the page with a finger on the photos still works. The trial could not test these.

- [ ] **Step 6: Report to the user**

Say what works, what was checked, and what still waits: the two deals, the home meal photos, the list of other names, and the Pinterest covers, which should be replaced with her own pictures before the site is shared widely. Do not push or deploy until the user says so.
