# Phase 5: launch

**Date:** 19 December 2026 · **Goes with:** [technical.md](technical.md) section 13.

**Done when:** she uses her screen without help.

## In the code

- [x] 1. Security headers
- [x] 2. `robots.txt` and a sitemap with every dish in both languages
- [x] 3. `npm run backup` and `npm run restore`, tried once on a test database
- [x] 4. Accessibility: automatic check of every public page and the admin area, light and dark; focus returns to the search box after Esc
- [x] 5. Speed check of the built site
- [x] 6. A dish can have one short video

Measured on 19 December 2026, on a simulated slow phone (slow 4G, processor 4 times slower): text shows after about 1.1 seconds, the main photo after 2.3 to 3.2 seconds, and nothing jumps while a page loads.

## Only you can do these

- [ ] `npm install`, then fill in `.env.local`: `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, and the three Cloudinary keys
- [ ] Run `npm run staff` twice: one account for her, one for you
- [ ] Run `npm run seed` again (it adds only what is missing) and `npm run add-photos`
- [ ] Vercel: connect the repository and add the same variables, with `NEXT_PUBLIC_SITE_URL` set to the site's https address before the first build. Frankfurt is already set in `vercel.json`, and a live build stops by itself if the address is missing or still localhost (`src/lib/launch-check.ts`). Its free plan is for non-commercial use ([technical.md](technical.md), section 3), and Netlify is the fallback
- [ ] Domain name, then `NEXT_PUBLIC_SITE_URL` and `BETTER_AUTH_URL` with it, and deploy again
- [ ] One real order from a real phone, and one with 30 dishes
- [ ] Her yes. Then remove the `X-Robots-Tag: noindex` header in `next.config.ts` and its test in `e2e/browse.spec.ts`
- [ ] Sit with her once while she uses the three buttons
