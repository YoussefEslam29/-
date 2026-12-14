# صُنّاع السعادة — Technical Plan

**Status:** draft for your review · **Date:** 14 December 2026
**Goes with:** [idea.md](idea.md), which says what the site does. This file says how it is built.

---

## 1. Shape

**One Next.js app** holds the public site and the private admin area. Two outside services hold the data and photos. The client's order never passes through our server: the phone writes the message and opens WhatsApp.

```
Client's phone ──► Next.js app (Vercel) ──► MongoDB Atlas   (products, settings, staff)
      │                    ▲
      │                    └── signs uploads
      ├──► Cloudinary  (shows photos; staff upload straight to it)
      └──► WhatsApp    (the order)
```

Other shapes considered: a separate backend (more to host and look after) and a ready-made shop service (monthly fee, and her "as few taps as possible" screen would be hard to get). Neither is worth it at this size.

---

## 2. Tools

| Job | Choice | Why |
|---|---|---|
| Framework | Next.js 16, App Router, TypeScript | Your stack. Needs Node 20.9 or newer; this computer has 24 |
| Styling and parts | Tailwind CSS, shadcn/ui | Has right-to-left support built in |
| Two languages | next-intl | Arabic and English routes, works with Next.js caching |
| Dark and light | next-themes | Follows the phone, remembers the choice |
| Animation | motion (`motion/react`) | Your motion.dev choice |
| Database | MongoDB Atlas free cluster, Mongoose | Your stack |
| Staff sign-in | **Better Auth** | Chosen in place of Auth.js, which is now part of it |
| Photos | Cloudinary free plan | Resizes photos for each phone; not tied to the host |
| Input checks | Zod | One set of rules for forms and server |
| Code and hosting | GitHub, Vercel free plan | Your choice (see section 3) |
| Component workshop | Storybook | Check shared parts in both directions and both themes |

---

## 3. Hosting

**Chosen:** Vercel's free plan, deployed from the GitHub repository.

> **Risk you are accepting:** Vercel's [Terms of Service](https://vercel.com/legal/terms), section 4, limit the free plan to **personal or non-commercial use**, and let Vercel disable a site on it without notice. A kitchen that takes orders is commercial. Keeping the code on GitHub does not change that.

So the site is built to move in an afternoon:

- No Vercel-only services. Photos are on Cloudinary, data on Atlas, and nothing depends on scheduled jobs.
- **Fallback: Netlify free plan.** It [says commercial projects are allowed](https://www.netlify.com/blog/introducing-netlify-free-plan/) and supports Next.js. It gives 300 credits a month as a hard limit (a production deploy costs 15, 1 GB of traffic 20), and sites pause when they run out.
- Moving means: connect the same repository, copy the environment variables, point the domain.
- **Get a domain before printing QR cards or sharing the link widely.** A `vercel.app` address cannot move with you.

Put the server functions and the database in the same European region (Frankfurt if both offer it).

---

## 4. Pages

| Address | Page |
|---|---|
| `/` | Home |
| `/menu`, `/menu/[category]` | Categories and search |
| `/p/[id]` | Product |
| `/cart` | Cart, details, send |
| `/occasions` | Occasion request |
| `/about` | Story, delivery, payment, privacy |
| `/admin` | Sign-in, then her three switches or your dashboard |
| `/admin/products`, `categories`, `offers`, `reviews`, `settings` | Dashboard |

Arabic has no prefix. English is the same address under `/en`. **The browser's language is ignored**, so a first visit is always Arabic until the client switches.

**On phones** a bottom bar holds Home, Menu, Cart and WhatsApp. Size choice and the cart preview open as bottom sheets. Tap targets are at least 44 px.

---

## 5. Folders

```
src/
  app/[locale]/(site)/     public pages
  app/[locale]/admin/      staff pages
  app/api/auth/            sign-in endpoint
  features/                products, categories, cart, order, offers, reviews, settings
  components/ui/           shadcn parts
  lib/                     database, auth, photos, money, dates, WhatsApp message
  models/                  Mongoose models
  messages/                ar.json, en.json
  proxy.ts                 language routing
scripts/                   create staff accounts, export a backup
```

Each folder in `features/` keeps its screens, server actions and rules together.

---

## 6. Data

| Collection | Holds |
|---|---|
| `categories` | Arabic name, English name (optional), description, picture, order, hidden |
| `products` | Names and descriptions, category, photos, **sizes** (label and price, or no price), notice days, sold out, hidden, "today" date |
| `offers` | Product and size, offer price, start, end |
| `reviews` | First name, text or screenshot, client agreed, published |
| `settings` | WhatsApp number, delivery text, payment methods, home text, "on holiday until" |
| `counters` | Day, event, product, count (no personal data) |
| sign-in collections | Managed by Better Auth |

- **No client records.** Name and address stay on the client's phone and in WhatsApp.
- Money is stored as whole piastres, to avoid rounding errors.
- Dates follow Cairo time.
- **Expiry needs no timer:** a dish is "today's" only if its date is today; an offer shows only between its dates; holiday ends when its date passes.

---

## 7. How the main flows work

**Showing the menu**
- Pages are cached and tagged by what they show. When staff save a change, those tags are cleared, so the change appears at once.
- Time-based things (today, offers, holiday) use a short cache life, so they are at most a few minutes late.

**Ordering**
1. The cart and the client's name and address are kept on the phone, with a button to erase them.
2. Opening the cart fetches current prices and sold-out state, and flags any change.
3. The message is built on the phone, always in Arabic.
4. The button is a normal link to `https://wa.me/201210582937?text=…` (number read from settings), so the browser does not block it.
5. A "copy my order" button and the phone number are the backup.

**Uploading a photo**
1. The staff phone shrinks the photo first.
2. The server signs the upload, only for a signed-in staff member.
3. The photo goes straight to Cloudinary, so large files never pass through our server.
4. Pages ask Cloudinary for the right width and format, so Vercel's image quota is not used.

**Sharing**
- Each product has its own preview picture and title, so a link sent on WhatsApp or Facebook shows the food.

---

## 8. Sign-in and safety

- **Two accounts, two roles:** `owner` (her) and `manager` (you). Public sign-up is switched off.
- She can use the three switches and add products and categories. Editing, deleting, offers, reviews and settings are for the manager.
- Sign in with phone number and password. A script creates the accounts and asks for the password when you run it, so it is never written down in a file. Confirm in phase 2 whether the library needs a placeholder email for each.
- The session lasts about 90 days and renews with use, so she rarely signs in.
- Sign-in attempts are limited, with the count kept in the database (server memory does not last on Vercel).
- **Every server action checks the session and the role itself.** Hiding a page is not protection.
- A forgotten password is reset by you with the script.
- Review screenshots are cropped to remove phone numbers before upload.
- Secrets live in `.env` (never committed) and in the host's settings. `.env.example` lists the names only:

```
MONGODB_URI
BETTER_AUTH_SECRET
BETTER_AUTH_URL
CLOUDINARY_CLOUD_NAME
CLOUDINARY_API_KEY
CLOUDINARY_API_SECRET
NEXT_PUBLIC_SITE_URL
```

---

## 9. Free-plan limits to watch

| Service | Limit | What to do |
|---|---|---|
| Vercel free | Over the usage limits, a feature can stay off for up to 30 days | Photos come from Cloudinary; pages are cached |
| [Atlas free](https://www.mongodb.com/docs/atlas/reference/free-shared-limitations/) | 512 MB, 100 operations a second, pauses after 30 days with no connections | Caching; export a backup monthly, since the free cluster has no managed backups |
| [Cloudinary free](https://cloudinary.com/documentation/billing_and_plans) | 25 credits a month (1 credit is 1 GB stored, 1 GB sent or 1,000 transformations) | Shrink on upload, a few fixed widths |

These are generous for one home kitchen. Check them again at launch.

---

## 10. Right to left, themes and motion

- `<html lang="ar" dir="rtl">` by default, with shadcn's direction provider.
- Only start and end spacing (`ms-`, `pe-`), never left and right. Arrows and slide directions flip in Arabic.
- Fonts load through `next/font`: Aref Ruqaa, Tajawal, Cormorant Garamond.
- Colours are theme variables from the idea plan, defined once for light and dark.
- Motion loads in its small form and respects "reduce motion". The fly-to-cart effect is skipped for those users.
- The loading screen is designed in [design/loading-screen.html](design/loading-screen.html), in plain SVG and CSS. It stays hidden for loads under 0.3 seconds and never adds a wait. Inner pages use grey placeholders instead.

---

## 11. When something fails

- Server actions return `{ success, message, data }`; the message shows as a short notice in the user's language.
- Each area has its own error and "not found" screens.
- If the database cannot be reached, show a simple page with the WhatsApp button, so she still gets orders.
- A failed photo upload keeps the typed form so nothing is retyped.

---

## 12. Testing

| What | How |
|---|---|
| Message text, totals, offer and date rules | Small automatic tests, written first |
| Order in both languages; add a product; a signed-out visitor is refused | Browser tests (Playwright) |
| Shared parts in both directions and themes | Storybook |
| Contrast, keyboard, screen reader labels | Accessibility check |
| Real use | Her phone and a cheap Android on mobile data |

---

## 13. Build order

Each phase gets its own plan file in `Plans/` before its code is written.

| Phase | Built | Done when |
|---|---|---|
| **0. Content and accounts** | Visit, prices, photos, logo; you create the Atlas and Cloudinary accounts | Product list and keys are ready |
| **1. Browse** | Project setup, languages, themes, home, categories, products, sample data; first preview deploy | It works on a phone in both languages |
| **2. Manage** | Sign-in, roles, dashboard, photo upload, her three switches | A product added from a phone appears on the site |
| **3. Order** | Cart, details, WhatsApp message | A real test order arrives complete |
| **4. Extras** | Offers, reviews, occasion requests, today's dishes, counters, motion | Expiring things expire |
| **5. Launch** | Domain, backup script, accessibility and speed checks, hosting check | She uses her screen without help |

---

## 14. Still open

1. **Licence:** the repository has a GPL-3.0 `LICENSE`. It now looks private; if you make it public, others may reuse the code under that licence. Keep it only if you mean that.
2. Domain name.
3. Who adds new products day to day, you or her.
