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
npm run test:e2e       # Playwright: builds, serves on port 3100 (E2E_PORT changes it) with a throwaway database. E2E_NO_BUILD=1 skips the build
npx playwright test -g "search forgives"                              # one browser test
npm run seed           # copies the sample catalog and the first offers into MongoDB; needs .env.local; fills only what is empty
npm run staff          # makes a dashboard account or changes its password; asks in the terminal
npm run backup         # menu, offers, reviews, settings and numbers to backups/ (no accounts)
npm run restore -- backups/<file>.json   # refuses a database that is not empty, unless --replace is added
npm run storybook      # port 6006; npm run build-storybook to check it builds
npx tsx scripts/share-image.ts   # redraws public/share.png; needs Chrome and internet for the fonts
```

- Vitest only runs `src/**/*.test.ts` in a Node environment. Those tests cover plain logic (rules, mappers, price formatting, source choice). Pages and components are checked by Playwright and Storybook.
- Playwright uses the Google Chrome already installed (`channel: 'chrome'`), with a Pixel 7 phone and an **English** browser locale on purpose, to prove that Arabic is still the default.

## Architecture

**One Next.js app (`src/`), no separate backend.** It holds the public menu, the cart that writes a WhatsApp message, and the dashboard under `/admin`.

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
- The sample data is the fallback for development, and what `npm run seed` copies. Nothing else should depend on it being there.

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
- A change shows at once through `updateTag()` in a Server Action. The tags are `catalog`, `offers`, `reviews` and `settings`.
- Public pages export `ensureStatic = 'navigation'`. Without it, the first visitor after a change got the page as it was when the site was built. Such a page needs `generateStaticParams` and may not read cookies, headers or `searchParams`.
- Next.js keeps the last pages alive but hidden. A form must reset when its data changes (`EditForm` does), and a browser test must look for `:visible`.

### The dashboard

- `src/app/[locale]/admin`, with the code in `src/features/admin`. Two roles in `src/lib/roles.ts`: `owner` (her: three switches, adding products and categories) and `manager` (everything).
- Every page calls `requireStaff(role)` and every Server Action runs inside `staffAction(role, ...)`. That is the protection; hiding a button is not.
- Sign-in is Better Auth (`src/lib/auth.ts`) with a phone number as the username. Public sign-up is off. Five tries in five minutes, counted in the database.
- Dashboard pages read with the uncached `loadX()` functions, public pages with the cached `getX()`.
- The database accepts only photos and videos from her own Cloudinary account, or `/photos/...`. Photos are shrunk on the phone, then go straight to Cloudinary with a pass from `signUpload()`.
- Without `MONGODB_URI` and `BETTER_AUTH_SECRET`, `/admin` says what is missing and the public site still works.

### The cart and the order

- `src/features/cart`: the rules and the message are plain functions (`rules.ts`, `message.ts`). The cart and the client's details live only in the phone's `localStorage` (`store.ts`). The site never receives a name, a phone number or an address.
- `/api/cart?ids=` answers with today's prices and what ran out, uncached, so an old cart cannot order at an old price.
- A holiday (`awayUntil` in the settings) stops orders until its day, everywhere at once, through `useAwayUntil()`.

### The numbers

`src/features/counts` adds 1 per day, event and dish through `/api/count`. No address, cookie or browser name is read. A dish is called the most ordered only after 3 orders in 30 days.

### Safety headers

`src/lib/security.ts`. A new outside address (a map, a font, a video host) is blocked until it is added there.

### Going live

- `vercel.json` puts the server functions in Frankfurt, next to the database.
- `next.config.ts` stops the live Vercel build (`VERCEL_ENV=production`) when `NEXT_PUBLIC_SITE_URL` is missing, not https, or still localhost, or when `BETTER_AUTH_URL` is a different address (`src/lib/launch-check.ts`). The address is written into every page at build time, so changing it needs a new build. Local builds, previews and the tests are not checked.

### The home page

`Plans/HOME_UI.md` says what it does, `Plans/home-ui-build.md` how it was built.

- `getToday()` (`features/catalog/today.ts`) is the date in Cairo, cached for minutes. Any page that uses it refreshes itself, up to an hour late. `dailyPicks()` uses the date as a seed, so everyone sees the same dishes that day.
- Deals are in MongoDB and edited in the dashboard. `features/deals/data.ts` holds the first two, which `npm run seed` copies. One without `contents`, `image` and `lastDay` does not show. After `npm run test:e2e` the local build holds the test data, so build again before `npm run start`.
- Photos: `features/catalog/photos.ts` says which photo belongs to which dish. It feeds the sample menu, and `npm run add-photos` copies it to MongoDB, but only to dishes that have no photo yet. To change or remove a photo after that, use the dashboard. Category pictures are replaced on every run. Deploy the photo files first; the site shows the new photos within about an hour.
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

`Plans/` is the source of truth: `idea.md` (what it does), `technical.md` (how it is built), `design/` (approved look, Stitch prompts, a clickable preview in `preview.html`), and one `phase-N-*.md` per build phase with checkbox steps. The code of every phase is done. What is left is in `phase-5-launch.md`, under "Only you can do these".
