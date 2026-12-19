# Phase 2: manage

**Date:** 19 December 2026 · **Goes with:** [technical.md](technical.md) sections 6 to 8 and 14, [idea.md](idea.md) section 7, [HOME_UI.md](HOME_UI.md) step B.

**Done when:** a product added from a phone appears on the site, and a signed-out visitor is refused.

## What it adds

| Who | Address | What |
|---|---|---|
| Everyone | `/admin` | Sign-in with phone number and password |
| Her (`owner`) | `/admin` | Three big buttons: خلص، أكل النهارده، إجازة. A small المزيد to add a product or a category |
| You (`manager`) | `/admin` | The same three, plus products, categories, offers, reviews and settings |

## Decisions

- **Better Auth 1.7** with its username plugin. The username is the phone number, so `010…`, `+20 10…` and `٠١٠…` are the same account. The library needs an email, so each account gets a placeholder one that nothing is ever sent to.
- Sign-in goes through `/api/auth/sign-in/username`, not a Server Action, because only that road counts attempts. 5 tries in 5 minutes, counted in the database.
- Accounts are made and passwords reset with `npm run staff`. Nobody can sign up.
- A session lasts 90 days. Opening the admin area renews it.
- **Every action checks the session and the role itself**, through one wrapper (`staffAction`). It returns `{ success, message, data }`. `message` is a key that the screen translates, because Server Actions cannot read the page's language in Next.js 16.
- The browser shrinks a photo to 1600 px and draws it again before upload. That also drops the location stored in phone photos.
- Cloudinary photos use their own loader with five fixed widths, so Vercel's image quota is not used and few conversions are made. Photos in `public/` still use the normal one.
- Offers move from `data.ts` to the database. The two waiting deals are copied by `npm run seed` and stay hidden until their missing details are filled in.
- «خلص» stays until she turns it off, so its tag no longer says «النهارده».
- Public pages export `ensureStatic = 'navigation'`. Without it, the first visitor after a change got the menu as it was at the last build, old prices included.
- Without `MONGODB_URI` or `BETTER_AUTH_SECRET` the site still runs on the built-in menu, and `/admin` says what is missing.
- Browser tests run against a throwaway MongoDB started by `e2e/server.ts`. They never touch the real one.

## Tasks

- [x] 1. Rules with tests: phone numbers, prices typed by hand, ids, input checks, Cloudinary addresses and signature
- [x] 2. Models: settings, offers; new product fields (`todayOn`, `video`)
- [x] 3. Sign-in, roles, `npm run staff`
- [x] 4. Her three switches
- [x] 5. Products and categories, with photo upload
- [x] 6. Offers and settings; the public pages read the WhatsApp number and texts from settings
- [x] 7. Browser tests: refused when signed out, owner and manager limits, add a product and see it, sold out in two taps
- [x] 8. Full check, commit
