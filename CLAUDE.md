# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

The rules for this project (what is already decided, the easy-to-break rules, which skills to use, how to finish a task) are in `.claude/CLAUDE.md`, which loads together with this file. This file adds the commands and the architecture. `AGENTS.md` (written by Next.js) says to read the matching guide in `node_modules/next/dist/docs/` before writing Next.js code, because this is Next.js 16 with Cache Components.

## Commands

```bash
npm run dev            # http://localhost:3000, on sample data unless MONGODB_URI is set
npm run build
npm run lint
npm run typecheck      # runs `next typegen` first; the PageProps / LayoutProps types only exist after it
npm test               # Vitest, once
npx vitest run src/features/catalog/rules.test.ts -t "priceSummary"   # one file, one test
npm run test:e2e       # Playwright: builds, serves on port 3100 with CATALOG_SOURCE=sample
npx playwright test -g "search forgives"                              # one browser test
npm run seed           # copies the sample catalog into MongoDB; needs .env.local; does nothing if products exist
npm run storybook      # port 6006; npm run build-storybook to check it builds
npx tsx scripts/share-image.ts   # redraws public/share.png; needs Chrome and internet for the fonts
```

- Vitest only runs `src/**/*.test.ts` in a Node environment. Those tests cover plain logic (rules, mappers, price formatting, source choice). Pages and components are checked by Playwright and Storybook.
- Playwright uses the Google Chrome already installed (`channel: 'chrome'`), with a Pixel 7 phone and an **English** browser locale on purpose, to prove that Arabic is still the default.

## Architecture

**One Next.js app (`src/`), no separate backend.** Phase 1 is the public menu only. Sign-in, the dashboard, the cart and the WhatsApp order message are later phases listed in `Plans/`.

### Where the menu comes from

Every page reads the menu through one function, `getCatalog()` in `src/features/catalog/queries.ts`. It is `'use cache'` with `cacheLife('hours')` and `cacheTag('catalog')`, and it is the only place that filters: hidden products are dropped, and a category appears only if it is not hidden and still has a visible product. Pages and components never see hidden items.

Behind it, `source.ts` picks the data:

```
getCatalog() → loadCatalog() ─ no MONGODB_URI, or CATALOG_SOURCE=sample → sample.ts
                             └ otherwise → mongo-source.ts → Mongoose models (src/models) → mappers.ts
```

- `mappers.ts` turns stored documents into the plain types in `features/catalog/types.ts`. Those types are all the UI knows about.
- Documents use readable string `_id`s (`peas-carrots`, `ready`), which are also the URLs: `/p/[id]`, `/menu/[category]`.
- A variant with `pricePiastres: null` means "ask on WhatsApp". `priceSummary()` in `rules.ts` turns a product's variants into `ask`, `exact` or `from`. Arabic search ignores diacritics and spelling variants (`normalize()` in the same file).
- `lib/db.ts` caches the Mongoose connection on `globalThis`, so serverless calls reuse it.
- The sample data is the fallback for development and for the Playwright run. Nothing else should depend on it being there.

### Routing and languages

The `[locale]` folder holds the root layout (`src/app/[locale]/layout.tsx`), which renders `<html lang dir>` and the theme, direction and next-intl providers. Public pages are in the `(site)` group, which adds the header, footer and bottom bar.

- `src/proxy.ts` (next-intl middleware, Next.js 16's name for middleware) and `src/i18n/routing.ts`: Arabic has no prefix, English is under `/en`, and `localeDetection` and `localeCookie` are off.
- `src/i18n/request.ts` reads the locale from `next/root-params`, not from a header or cookie, which is what lets pages stay cacheable. It also sets the time zone to `Africa/Cairo`.
- Use `Link` and `usePathname` from `@/i18n/navigation`, not from `next/link` or `next/navigation`, or the language prefix is lost.
- An unknown address under `(site)` is caught by `[...rest]/page.tsx`, which calls `notFound()`, so it gets the same header and bar.

### Cache Components patterns used here

- A page with a dynamic segment (`menu/[category]`, `p/[id]`) has `generateStaticParams` built from `getCatalog()`. It returns a `'_'` placeholder when the catalog is empty, because Cache Components needs at least one entry.
- The default export is a sync wrapper that puts an async content component inside `<Suspense fallback={<ListSkeleton />}>`, and only that inner component awaits `params`. `generateMetadata` reads the same catalog.
- Components that call `usePathname` (`BottomBar`, `LanguageButton`) are wrapped in `<Suspense>` for the same reason.
- To make a change in the data show at once, the call is `updateTag('catalog')` from a Server Action. Nothing calls it yet; the dashboard phase will.

### The home page

`Plans/HOME_UI.md` says what it does, `Plans/home-ui-build.md` how it was built.

- `getToday()` (`features/catalog/today.ts`) is the date in Cairo, cached for minutes. Any page that uses it refreshes itself, up to an hour late. `dailyPicks()` uses the date as a seed, so everyone sees the same dishes that day.
- Deals are in `features/deals/data.ts` by hand. One without `contents`, `image` and `lastDay` does not show. `DEALS_SOURCE=test` swaps in test deals, for Playwright only. After `npm run test:e2e` the local build still has the test deal in it, so build again before `npm run start`.
- Photos: `features/catalog/photos.ts` says which photo belongs to which dish. It feeds the sample menu, and `npm run add-photos` copies it to MongoDB, but only to dishes that have no photo yet. To change or remove a photo after that, edit `images` in MongoDB. Category pictures are replaced on every run. Deploy the photo files first; the site shows the new photos within about an hour.
- The open search is part of the address (`/?search`), through `search-state.ts`.
- The photo that grows into a dish page needs `prefetch` on the card, and `::view-transition { left: 0 }` in `globals.css` for Arabic.
- A slider with 2 to 6 slides repeats them (`repeated()` in `features/home/row.ts`), so no photo is seen jumping from one side to the other.

### Interface parts

- `src/components/ui` is shadcn, style `base-nova` on **Base UI**, not Radix: `DirectionProvider` takes `direction`, and `components.json` has `rtl: true`. `buttonVariants()` can be called from Server Components.
- `src/components/site` is the shell and the loading screen (`splash.tsx` and its CSS module are a port of `Plans/design/loading-screen.html`).
- `src/features/catalog/components` holds the menu parts. Only `product-search.tsx` and `share-button.tsx` are client components. `product-row-view.tsx` is the link-free view that Storybook shows.
- Colours are CSS variables in `src/app/globals.css` for light and for `.dark`; `Plans/design/DESIGN.md` is the source of the values. Fonts come from `src/app/fonts.ts`.
- Storybook (`.storybook/`) has its own Vite config, so Tailwind is added there too. Its toolbar switches language, direction and theme.

### Plans

`Plans/` is the source of truth: `idea.md` (what it does), `technical.md` (how it is built), `design/` (approved look, Stitch prompts, a clickable preview in `preview.html`), and one `phase-N-*.md` per build phase with checkbox steps. `phase-1-browse.md` has tasks 1 to 7 done; task 8 (push, Vercel preview, phone check) needs the user's go-ahead.
