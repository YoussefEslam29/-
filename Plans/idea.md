# صُنّاع السعادة — Website Plan

**Status:** phase 1 built, first price list in, more products still to come · **Date:** 14 December 2026, updated 15 December 2026
**What this file is:** the plan from the users' side: who uses the site, what they do, and how it looks and feels. The technical plan comes in a separate file in this folder.

---

## 1. The idea

A home kitchen in **Alexandria** makes home food, ready-to-cook items, chocolate and sweets. Today clients find it through a Facebook page. The website gives them one place to see everything, know the prices and send a clear order to her **WhatsApp (+20 12 10582937)**.

**The site is a menu that writes the order for you.** It takes no money and creates no client accounts. She confirms price, delivery and payment in the chat, as she does now.

**Goals**

1. Clients find a product and its price without asking.
2. An order reaches her WhatsApp complete: items, name, address, date and payment method.
3. She spends almost no time on the site. It keeps working if she never opens it.

**How we will know it works**

- A first-time client can send an order in under 2 minutes.
- She does not have to ask "what did you want?" or "where to?".
- Nothing on the site needs her attention daily.

---

## 2. What she sells today

Seen on the [Facebook page](https://www.facebook.com/profile.php?id=61578144632708). Without signing in, Facebook shows only 8 photos, and **none of those 8 has a price on it**.

| Seen on the page | Category | Photo | Price |
|---|---|---|---|
| Bagged green peas | Ready to cook | Looks real | To collect |
| Bagged peas and carrots | Ready to cook | Looks real | To collect |
| Bagged pink cubes, probably لانشون (confirm) | Ready to cook | Looks real | To collect |
| Cored zucchini, peppers and potatoes for محشي | Ready to cook | Looks real | To collect |
| Birthday chocolate set with a name | Chocolate and gifts | Labelled "AI content" | To collect |
| Chocolate box with names and hearts | Chocolate and gifts | One labelled "AI content", one not | To collect |
| Chocolate flower bouquet card | Chocolate and gifts | Labelled "AI content" | To collect |

Her cover picture also promises **home meals** (أكلات بيتية), but none of the 8 photos shows one.

**First price list, 15 December 2026.** The user copied 62 lines from her WhatsApp group: ready vegetables, محاشي, and cooked or ready-to-cook dishes. They are in `src/features/catalog/sample.ts`, as 58 products with her prices. Chocolate has no prices yet. She sells much more than this list, so more will follow. What to confirm with her is in [phase-0-content.md](phase-0-content.md), section 2.

**Categories to start with:** أكل بيتي، جاهز على التسوية، محاشي، أكل صحي، شوكولاتة وهدايا، حلويات. Each one appears on the site once it has a product. «أكل صحي» comes from your first note; ask her what goes in it.

---

## 3. Who uses it

| Person | Who they are | What they need |
|---|---|---|
| **Client** | Mostly on a phone, often coming from Facebook or a shared link, in Alexandria | See food, know the price, order fast, no sign-up |
| **Her (owner)** | Busy cooking, not interested in managing software | Almost nothing: a few one-tap switches |
| **Manager (you)** | Sets up and looks after the site | Add and edit everything |

---

## 4. Rules for the whole site

1. **No client accounts.** Nobody signs in to order.
2. **Her time comes first.** Every task for her is optional and takes under a minute. Anything that expires does so by itself.
3. **Egyptian Arabic first.** English is a second language, not a requirement for adding products.
4. **Phone first.** Big buttons, short text, photos that load fast.
5. **Real photos only** for products. What the client sees is what they get.
6. **A missing price never blocks anything.** The product shows «السعر على واتساب».

---

## 5. The client side

### 5.1 The journey

Open link → see today's dishes and categories → pick a product and size → add to cart → fill name and address → **send on WhatsApp** → she confirms in the chat.

### 5.2 Screens

**Home**
- Logo, name and tagline: «صناعة الطعم... وصناعة اللحظة»
- **أكل النهارده** (only when something is switched on)
- Categories with pictures
- Offers (only when one is running)
- "Order something special" for occasions
- Customer reviews
- Footer: WhatsApp, phone, Facebook, "we deliver in Alexandria"

**Category page**
- Product cards: photo, name, price or «يبدأ من», add button
- Tags on cards: خلص، عرض، محتاج حجز
- Search by name across all products

**Product page**
- One or more photos, name, short description
- Sizes or weights, each with its own price
- Quantity
- "Order X days before" when the item needs notice
- Add to cart, and a share button for sending it to a friend

**Cart and order**
- Items with quantity controls, and the total
- **Name** and **address / area** (required)
- **Wanted date** (required only if an item needs notice; earlier dates cannot be picked)
- **Payment:** كاش عند الاستلام or إنستاباي
- Note (optional)
- Delivery fee: «بيتحدد على واتساب»
- One large button: **ابعت الطلب على واتساب**

**Occasion request** (names on chocolate, birthdays, events)
- Occasion, names to write, date, number of people, budget, note
- Opens WhatsApp with the request written out. Reference photos are sent in the chat.

**About and contact**
- Her story in a few lines, delivery in Alexandria, payment methods, WhatsApp and call buttons
- A short privacy note

### 5.3 The message she receives

Example (names and address are made up):

```
أهلاً صناع السعادة 👋
ممكن أطلب:
• 2 × بسلة وجزر (1 كيلو) — ___ ج
• 1 × كوسة متقورة (1 كيلو) — السعر على واتساب

الإجمالي: ___ ج + أصناف لسه هيتحدد سعرها
التوصيل: هيتحدد

الاسم: منى
العنوان: سموحة، ...
الميعاد: الخميس 17/12
الدفع: كاش عند الاستلام
ملاحظة: ...
```

The message is always written in Arabic, even when the client browses in English.

---

## 6. Client information and privacy

| Question | Answer |
|---|---|
| How do we know who ordered? | The client types name and address in the cart. She sees their phone number in WhatsApp. |
| Where is it saved? | In the WhatsApp message, and on **the client's own phone** so they don't type it again. **The site does not save it.** |
| Can the client erase it? | Yes, with a "امسح بياناتي" button. |
| Where is her order history? | In her WhatsApp chats. |
| What does the site record? | Anonymous counts only: visits, popular products, taps on the order button. |
| InstaPay details | Not published on the site. She sends them in the chat. |

**Trade-off:** there is no order list or sales report on the site, and if a client opens WhatsApp but never presses send, nobody knows. Saving orders can be added later; it would need a clear notice to clients about what is kept.

---

## 7. Her side and your side

### 7.1 Her screen: three switches

She signs in once on her phone and stays signed in. The first screen has only:

| Button | What it does | Resets by itself |
|---|---|---|
| **خلص** | Mark a product sold out, or bring it back | No |
| **أكل النهارده** | Tap the dishes available today | Yes, at midnight |
| **إجازة** | Pause ordering; the site shows when she is back | Yes, on the return date |

A small **المزيد** button lets her add a product or a category if she wants to. If she prefers, she sends a photo and a price to you on WhatsApp and you add it.

### 7.2 Your dashboard

| Area | What you can do |
|---|---|
| **Products** | Add, edit, hide, delete (with a confirm step) |
| **Categories** | Add any new category with its own name, picture and description; rename and reorder. Empty ones stay hidden. |
| **Offers** | New price, start and end date; disappears after the end date |
| **Reviews** | Add text or a screenshot; publish or hide |
| **Settings** | WhatsApp number, delivery text, payment methods, home page text |

**A product has:** Arabic name (required), category (required), photo, sizes and prices, description, days of notice, English name and description (optional). Only the first two are required, so adding one is quick. A product without a photo shows a branded placeholder.

---

## 8. Features

**In the first version**
- Public menu with categories, search and product pages
- Cart that writes the WhatsApp order
- Arabic and English, dark and light
- Sizes and weights, advance notice, price on WhatsApp
- Today's dishes, offers, reviews, occasion requests
- Her three-switch screen and your dashboard
- Motion and animation

**Possible later**
- Saved orders and simple sales numbers
- Ramadan and Eid pre-order section
- Delivery fees by area
- Installable app icon on the phone

**Not doing**
- Online card payment
- Client accounts
- Order tracking

---

## 9. User stories

### Client
| # | As a client I want to… | So that… | Done when |
|---|---|---|---|
| C1 | browse by category | I find what I'm after | Every visible product belongs to a category |
| C2 | see prices and sizes | I don't have to ask | Each product shows a price or «السعر على واتساب» |
| C3 | see what is cooked today | I can order for tonight | The section shows only today's choices |
| C4 | add several items | I send one order | The cart keeps items if I close the page |
| C5 | pick a date | the food is ready when I need it | Dates too early are blocked |
| C6 | choose cash or InstaPay | she knows how I'll pay | The choice appears in the message |
| C7 | request a custom chocolate | it has the names I want | The request arrives with names and date |
| C8 | switch to English | I can read it comfortably | The whole layout flips to left-to-right |
| C9 | use dark mode | it's easy on my eyes | It follows my phone and remembers my choice |
| C10 | order without an account | it's quick | No sign-up anywhere |

### Her
| # | As the owner I want to… | So that… | Done when |
|---|---|---|---|
| H1 | mark something sold out in two taps | nobody orders it | It shows «خلص» and cannot be added |
| H2 | switch on today's dishes | clients see them | They vanish by themselves at midnight |
| H3 | pause orders when I'm away | I'm not flooded | A banner shows and ordering is off |
| H4 | add a category when I start something new | I can name it what I like | It appears once it has a product |
| H5 | receive complete orders | I don't chase details | Name, address, date and payment are all there |

### Manager
| # | As the manager I want to… | So that… | Done when |
|---|---|---|---|
| M1 | add a product in under a minute | the menu stays current | Name and category are enough to publish |
| M2 | run an offer with an end date | I don't forget to remove it | It disappears on time |
| M3 | publish a client's review | new clients trust her | Phone numbers are hidden and the client agreed |

---

## 10. Branding

**Name:** صُنّاع السعادة (in English: *Sonaa El Saada*, "Makers of Happiness"; confirm the spelling)
**Line:** «حلويات شوكولاتة وأكلات بيتية»
**Slogan:** «صناعة الطعم... وصناعة اللحظة»
**Feeling:** homemade, generous, clean, a little special

**Voice:** warm, simple Egyptian Arabic, as she would talk to a neighbour.

| Moment | Arabic | English |
|---|---|---|
| Order button | ابعت الطلب على واتساب | Send order on WhatsApp |
| Empty cart | السلة لسه فاضية... تعالى شوف عملنا إيه | Your cart is empty. Come see what we made |
| Sold out | خلص النهارده | Sold out today |
| No price | السعر على واتساب | Price on WhatsApp |
| Needs notice | محتاج حجز قبلها بيومين | Order 2 days ahead |

**Colours** (proposed from her logo and cover)

| Colour | Code | Use |
|---|---|---|
| Cocoa | `#2B1B14` | Dark mode background, light mode text |
| Chocolate | `#4A2C1D` | Cards in dark mode |
| Gold | `#C9A24B` | Accents and buttons on dark |
| Deep gold | `#8A6A1F` | Gold-coloured text on light backgrounds |
| Cream | `#FBF6EC` | Light mode background, dark mode text |
| Rose | `#A94E5E` | Offers and gift touches |

**Fonts:** *Aref Ruqaa* for Arabic headings, *Tajawal* for everything else, *Cormorant Garamond* for English headings.

**Logo:** keep her gold calligraphy. We need a clean version without the background picture, for small sizes.

**Photo guide for her** (one page, in Arabic)
1. Stand near a window, in daylight, with no flash.
2. Put the food on a plain plate or cloth.
3. Take one photo from above and one from the side.
4. Fill the frame, and wipe the lens first.
5. Don't add filters or AI.

**Outside the site (optional):** add the link to the Facebook page, and put a small card with a QR code in each box.

---

## 11. Look, languages and motion

- **Arabic** is the default and reads right to left. **English** mirrors the whole layout. A button at the top switches.
- **Dark and light** follow the phone's setting; a button changes it and the choice is remembered.
- **Motion:** items fade up as you scroll; a product flies into the cart; a soft gold shine crosses the name once on the home page; screens change smoothly; grey shapes show while photos load.
- **Restraint:** motion never delays an order, and turns off for people who reduce motion on their phone.
- **Comfort:** readable contrast, large buttons, photos described for screen readers.

---

## 12. When things go wrong

| Situation | What the site does |
|---|---|
| WhatsApp doesn't open | Shows the number and a "copy my order" button |
| Item sold out while in the cart | Marks it and asks the client to remove it |
| Price changed since it was added | Shows the new price and says it changed |
| Slow internet | Shows placeholders first, then photos |
| Nothing cooked today, or no offers | The section is simply not shown |
| She is away | Browsing works, ordering is paused with a return date |

---

## 13. What to collect from her (one visit)

The sheet to fill in is in [phase-0-content.md](phase-0-content.md).

- [ ] Every product with its sizes and prices (first list in on 15 December 2026, the rest to come)
- [ ] The photos that already have prices on them
- [ ] Which items need notice, and how many days
- [ ] Real photos of chocolate and home meals
- [ ] What she wants to say about delivery inside Alexandria
- [ ] Her InstaPay is ready (the details stay in WhatsApp)
- [ ] Two or three lines about herself and the kitchen
- [ ] Reviews she likes, with those clients' OK
- [ ] Whether she wants to add things herself or send them to you

---

## 14. Running costs and one decision

- **Hosting:** Vercel's free plan, as you chose. Its [Terms of Service](https://vercel.com/legal/terms) (section 4) limit that plan to **personal or non-commercial use**, so there is a risk the site is switched off. The [technical plan](technical.md) keeps it easy to move.
- **Domain name:** a yearly fee. Get it before sharing the link widely.
- **Database and photo storage:** free plans from MongoDB Atlas and Cloudinary.

---

## 15. Build phases

| Phase | What is built | Check before moving on |
|---|---|---|
| **0. Content and brand** | Visit, prices, photos, clean logo | We have a real product list |
| **1. Browse** | Home, categories, product pages, both languages, both themes | It looks right on a phone |
| **2. Manage** | Your dashboard, her three switches | You can add a product from your phone |
| **3. Order** | Cart, details form, WhatsApp message | A test order arrives complete |
| **4. Extras** | Today's dishes, offers, reviews, occasion requests, motion | Expiring things expire |
| **5. Launch** | Test with her and two or three clients, fix, publish, add the link to Facebook | She can use her screen without help |

No launch date is set.

---

## 16. Still open

1. The rest of her products and prices, and the sizes her first list leaves out.
2. Domain name, and the English spelling of the brand.
3. What the pink cubes in the bags are.
4. Who adds new products day to day, you or her.

---

## 17. Notes for the technical plan

The details are in [technical.md](technical.md): tools, pages, folders, data, sign-in, hosting and build order. After it comes one plan file per build phase.
