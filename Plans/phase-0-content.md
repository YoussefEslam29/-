# Phase 0: content and accounts

**Date:** 15 December 2026
**Goes with:** [idea.md](idea.md), section 13 (what to ask her) and [technical.md](technical.md), section 13.

No code here. **Phase 1 can start without any of this**: it runs on a built-in menu with placeholder pictures, and a product without a price shows «السعر على واتساب».

| What | Needed by |
|---|---|
| MongoDB Atlas, Vercel | End of phase 1 |
| Photos | Any time in phase 1 |
| Cloudinary | Phase 2 |
| Prices and sizes | Phase 3, so a test order has a real total |
| Domain name | Phase 5 |

---

## 1. Accounts (you create these)

Paste every key into `.env.local` yourself. Never put one in a plan, a chat or a commit.

### MongoDB Atlas

- [ ] Free cluster, region **Frankfurt**
- [ ] A database user with a long generated password, allowed to read and write one database only: `sonaa`
- [ ] Network access open to `0.0.0.0/0` (anywhere). Vercel's addresses change, so a fixed list would block the site. The password is then the only lock, so keep it long and private
- [ ] The connection string in `.env.local` as `MONGODB_URI`, **with the database name in it**: `…mongodb.net/sonaa?…`

### Vercel

- [ ] Account connected to the GitHub repository. Phase 1, task 8 says what to fill in

### Cloudinary (phase 2)

- [ ] Free account. Keep the cloud name, API key and API secret for phase 2

---

## 2. Products and prices

**In already:** the 62 lines from her WhatsApp group (15 December 2026), in `src/features/catalog/sample.ts`. Every price was compared with the message. To add more, paste the next part of her list into a chat, or add lines to that file in the same way.

**Ask her about these.** The site shows her price and does not guess the rest:

- [ ] Is she happy for her group prices to be on a public site?
- [ ] «عنب مسلوق ومتنضف» 180 ج: read as ورق عنب. Right? And how much is it, a kilo?
- [ ] «ملوخية متخرطة فريش» 40 ج and «طحينة خام» 250 ج: how much is it for? The site says «اسأل عن الكمية»
- [ ] بشاميل، جلاش، رقاق، نجرسكو: cooked, or ready for the oven? They are under أكل بيتي
- [ ] محاشي by the kilo: cooked, or ready to cook?
- [ ] How many people is the large نجرسكو tray for?
- [ ] Which items need notice, and how many days?

**Still without a price.** The three chocolate box sizes are guesses. Leave a price empty if she prefers to say it on WhatsApp.

| المنتج | القسم | الأحجام والأسعار | محتاج كام يوم حجز؟ | صورة حقيقية؟ |
|---|---|---|---|---|
| المكعبات البمبي (لانشون؟) | جاهز على التسوية | | | |
| شوكولاتة بالأسامي | شوكولاتة وهدايا | صغيرة: / وسط: / كبيرة: | | |
| بوكيه ورد شوكولاتة | شوكولاتة وهدايا | | | |
| | أكل صحي | | | |
| | حلويات | | | |

Also ask: is there really a healthy food section, and what is in it? It is in your first note, but none of the 8 photos shows any.

---

## 3. Photos

Ask for the original photos as JPG. Photos from her phone can carry **the location of her home**, and they are too big for the site. This fixes both. Run it in Git Bash from the repository, after phase 1, task 1:

```bash
originals="D:/path/to/her/photos"
mkdir -p public/photos
for f in "$originals"/*.jpg; do
  node -e "require('sharp')(process.argv[1]).rotate().resize({ width: 1600, withoutEnlargement: true }).jpeg({ quality: 80 }).toFile('public/photos/' + require('path').basename(process.argv[1]))" "$f"
done
```

- [ ] File names in English, matching the product: `peas.jpg`, `peas-2.jpg`
- [ ] Originals stay outside the repository
- [ ] No picture labelled "AI content" on her page is used
