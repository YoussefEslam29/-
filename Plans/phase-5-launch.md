# Phase 5: launch

**Date:** 19 December 2026 · **Goes with:** [technical.md](technical.md) section 13.

**Done when:** she uses her screen without help.

## In the code

- [ ] 1. Security headers
- [ ] 2. `robots.txt` and a sitemap with every dish in both languages
- [ ] 3. `npm run backup` and `npm run restore`, tried once on a test database
- [ ] 4. Accessibility: automatic check of every public page and the admin area, light and dark; focus returns to the search box after Esc
- [ ] 5. Speed check of the built site
- [ ] 6. A dish can have one short video

## Only you can do these

- [ ] Fill in `.env.local`: `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, and the three Cloudinary keys
- [ ] Run `npm run staff` twice: one account for her, one for you
- [ ] Run `npm run seed` again (it adds only what is missing) and `npm run add-photos`
- [ ] Vercel: connect the repository, add the same variables, region Frankfurt. Its free plan is for non-commercial use ([technical.md](technical.md), section 3), and Netlify is the fallback
- [ ] Domain name, then `NEXT_PUBLIC_SITE_URL` and `BETTER_AUTH_URL` with it, and deploy again
- [ ] One real order from a real phone, and one with 30 dishes
- [ ] Her yes. Then remove the `X-Robots-Tag: noindex` header in `next.config.ts` and its test in `e2e/browse.spec.ts`
- [ ] Sit with her once while she uses the three buttons
