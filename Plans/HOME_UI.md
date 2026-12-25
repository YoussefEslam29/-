# صُنّاع السعادة — Home Page Plan

**Status:** design agreed with you on 18 December 2026. Built on the branch home-ui on 19 December 2026 ([home-ui-build.md](home-ui-build.md) has the steps).
**What this file is:** the new home page from the user's side: what is on it, how it behaves, how it looks and moves. No technical steps. Those come in a build plan after you approve this one.
**Goes with:** [idea.md](idea.md) (the whole site) and [design/DESIGN.md](design/DESIGN.md) (colours and fonts). Where they disagree about the home page, this file wins. Section 13 lists the differences.

---

## 1. Why the page needs work

The home page today is correct but empty. Every picture is the same pot icon, nothing moves, and only 4 dishes out of 60 are shown. There is no search on it, and nothing about her deals or her WhatsApp group.

**Goals**

1. A hungry visitor sees real food in the first two seconds.
2. Someone who knows what they want finds it from the top of the page without opening the menu.
3. Her deals are the first thing people notice after the search.
4. The page feels warm and alive, and still opens fast on a cheap phone.

**What you decided**

| Question | Your answer |
|---|---|
| How does the top 4 learn? | Count orders per dish, with no names |
| Which photos? | Your four pictures stay in «بتدور على إيه؟». A dish with a price shows only a real photo of her food. AI or stock pictures are for covers and banners, until she sends real ones |
| How do deals look? | Like [this Pinterest slider](https://www.pinterest.com/pin/970525788470144809/): the photo fills the card, with only the name and price on it |
| Page layout | Picture box, then a 2x2 grid of dishes for each category |
| Top of the page | A short welcome in the style of her Facebook cover |
| Motion | Lively but warm |

---

## 2. The page from top to bottom

```
┌─────────────────────────────┐
│ صُنّاع السعادة        EN  ☀  │  top bar (as now)
├─────────────────────────────┤
│     ~ warm chocolate ~      │
│       صُنّاع السعادة         │  1. Welcome
│ صناعة الطعم... وصناعة اللحظة │
│ ┌─────────────────────────┐ │
└─│ دور على أكلة أو حلو   🔍 │─┘  2. Search
  └─────────────────────────┘
  عروض سخنة
  ┌───┐ ┌─────────┐ ┌───┐
  │dim│ │BIG PHOTO│ │dim│ →      3. Hot deals
  └───┘ │ 300 ج.م │ └───┘
        └─────────┘
  بتدور على إيه؟
  ┌────────┬────────┐
  │  pic   │  pic   │            4. Picture box
  ├────────┼────────┤
  │  pic   │  pic   │
  └────────┴────────┘
  من المطبخ
  أكل بيتي             شوف الكل
  [dish] [dish]
  [dish] [dish]                  5. Four dishes from
  جاهز على التسوية     شوف الكل     each category
  [dish] [dish]
  [dish] [dish]
  محاشي · شوكولاتة وهدايا ...
  ┌───────────────────────────┐
  │    عايز حاجة مخصوص؟       │  6. Something special
  └───────────────────────────┘
  عن المطبخ · اتصل · فيسبوك       7. Footer
  ┌───────────────────────────┐
  │ انضم لجروب صُنّاع السعادة  │  8. WhatsApp group,
  └───────────────────────────┘     the very last thing
[ الرئيسية | المنيو | واتساب ]      bottom bar (as now)
```

Two sections from [idea.md](idea.md) are planned for later and already have a place: **أكل النهارده** goes between the deals and the picture box, and **customer reviews** go after "something special". Until they exist, nothing shows there.

---

## 3. Section by section

### 3.1 Welcome

A low banner in the mood of her Facebook cover: dark chocolate, warm light, her gold name, the slogan. It takes about a third of the first screen, so the deals are already peeking in below.

- The banner stays dark chocolate in light mode too, so the gold name always reads well.
- **The words are typed by the site, not part of the picture.** Her cover has spelling mistakes in its small text («الحظة» instead of «اللحظة»), so it is used for the mood only.

### 3.2 Search

The search bar sits on the lower edge of the banner.

**When the client taps it**

1. The bar glides up and stays at the top of the screen. The rest of the page steps back.
2. Before typing, they see «جرّب تدور على» with a few dish names to tap.
3. Results appear under the bar while they type: photo, name and price. Tapping one opens the dish.
4. The X, or the phone's back button, closes the search and returns them to the same place on the page.

**When the dish is not there,** the client never meets an empty page. The site tries these in order:

| Step | Example | What the client sees |
|---|---|---|
| 1. Spelling was close | «بشامل» | «قصدك بشاميل؟» with the dish under it |
| 2. Another name for something she makes | «مكرونة» | Her pasta dishes: نجرسكو and بشاميل |
| 3. She doesn't make it | «بيتزا» | «مالقيناش «بيتزا»، بس ممكن يعجبك:» and 4 dishes from the closest category, or the most popular ones |
| Always, at the end | any | «اسأل المطبخ على واتساب», which opens a ready message: «أهلاً صناع السعادة، عندكم بيتزا؟» |

Step 2 needs a short list of "other names" for her dishes. I will draft it and you correct it.

### 3.3 Hot deals «عروض سخنة»

**The look,** from your Pinterest video: tall photo cards in a row. The middle one is big and bright, the side ones are smaller and dimmer, and a soft glow sits behind. Theirs is red. Ours is gold.

**On the photo:** the tag «عرض», the deal name, the price, and the old price crossed out if there was one. No box and no button.

**How it moves**

- Every 4 seconds or so the photos move one step **to the right**, and the next one grows into the middle. It loops.
- In English the whole page is mirrored, so it moves the other way.
- It stops when someone touches it, and they can swipe it by hand. It carries on a few seconds after they let go.
- No pause button (removed 2026-12-25, the owner's choice). It stops under the mouse and while a finger is on it, and it does not move by itself for people who turn movement off on their phone or computer.

**Tapping the middle photo** opens the deal: what is in it, until when, her full poster, and the button «اطلب العرض», which opens WhatsApp with the deal written out. Tapping a side photo brings it to the middle.

**What goes in it**

1. Running deals first.
2. Then the most ordered dishes, tagged «الأكتر طلباً», up to 8 photos in all.
3. Before there are any order counts, real-photo dishes fill the places **without** that tag. The site never calls something popular, or a deal, when it isn't.

If no deal is running, the title changes to «اختيارات من المطبخ». A deal disappears by itself after its last day.

**The first deals, from her posters**

| Deal | Price | Before it goes on the site |
|---|---|---|
| **عرض الـ5:** 5 bags of one kind: قلقاس، فاصوليا، سبانخ، خضار مشكل، or طماطم متسبكة | 180 ج.م | **How heavy is one bag?** A kilo of قلقاس alone is 110 in her price list, so these can't be kilo bags. The deal must say the weight |
| **عرض ما حصلش:** 10 pieces of chocolate, plain or crispy | 300 بدل 350 | One clean photo without writing on it |
| **بسكوت حبة كاملة** | No price on the poster | It becomes a deal only when there is a price |

> The biscuit poster says it suits diabetics, strengthens immunity and supports the heart. **Don't repeat those lines on the site.** They are medical claims, and someone with diabetes may rely on them. «حبة كاملة» and «زبدة طبيعية» are fine if she confirms them.

### 3.4 «بتدور على إيه؟» picture box

It stays as it is, the open chocolate box with thin gold lines, and gets your four pictures:

| Category | Picture in MEDIA | Note |
|---|---|---|
| أكل بيتي | `home meal.jpg` | The grey and white squares behind the bowl are part of the picture and must be cut out |
| جاهز على التسوية | `Ready to cook.jpg` | It shows a whole raw chicken, which is not on her list. Her own vegetable bags would be a truer cover later |
| محاشي | `mahshi.jpg` | |
| شوكولاتة وهدايا | `choclete and gifts.jpeg` | Christmas tree and snowman. Nice now, out of season after early January |

Tapping a picture opens that category. A new category joins the box as soon as it has a dish.

### 3.5 «من المطبخ» four dishes from each category

Each category gets its own title, **4 dishes in a 2x2 grid**, and «شوف الكل». With today's 4 categories that is up to 16 places instead of 4 dishes.

**On each card:** photo, name, and price or «يبدأ من». Tapping it opens the dish. When the cart is built, a round + button adds it straight from here.

**Which 4 dishes?**

| Time | What shows |
|---|---|
| **Now** | 4 random dishes per category. A new mix every day at midnight, the same for everyone that day. At least two have a real photo when the category has them |
| **After the cart is live** | The most ordered dishes of the last 30 days. A dish needs at least 3 orders to earn a place, and the remaining places stay random |

- **How it counts:** when a client presses «ابعت الطلب على واتساب», each dish in the order gets +1, whatever the quantity. No name, phone or address is kept.
- **Its limit:** the site knows the button was pressed, not that the message was really sent. That is good enough for a top 4, but not for sales numbers.
- Sold-out dishes are skipped. A category with fewer than 4 dishes shows what it has, with no empty boxes. Chocolate has 2 today.

### 3.6 «عايز حاجة مخصوص؟» something special

The section stays and gets a picture: one of her chocolate boxes with names. The button opens WhatsApp as it does now.

### 3.7 Footer, then the WhatsApp group

The footer keeps its links: about, WhatsApp, phone, Facebook, delivery in Alexandria.

Under it, **the very last thing on the page** is the group card:

- Title «انضم لجروب صُنّاع السعادة», one line about new deals and dishes, and the button «ادخل الجروب».
- It opens https://chat.whatsapp.com/EhCbfvDdlUUAJnQ5xx6UCa. I checked it on 18 December 2026: it opens the group «صناع السعاده».
- **It must not look like the order button.** Ordering is solid gold. The group is an outlined card. Nobody should send their address to a whole group by mistake.
- A small line says «أعضاء الجروب بيشوفوا رقمك», because WhatsApp shows your number to the other members.

---

## 4. User stories

### Client
| # | As a client I want to… | So that… | Done when |
|---|---|---|---|
| U1 | search from the top of the home page | I find my dish without browsing | Tapping the bar moves it to the top, and results show while I type |
| U2 | spell a dish my own way | I still find it | «بشامل» finds بشاميل |
| U3 | get other ideas when my dish isn't there | I don't leave hungry | There are always similar dishes and a button to ask her |
| U4 | see today's deals right away | I don't miss a good price | Deals are visible with little or no scrolling |
| U5 | swipe the deals or stop them | I can look properly | Touching stops them for a few seconds |
| U6 | know exactly what a deal includes | there are no surprises | Each deal shows its contents, weight or count, and last day |
| U7 | see a few dishes from every category | I learn what she makes | Every category with dishes shows up to 4 |
| U8 | see what other people order | I choose faster | The top 4 follow real orders once there are enough |
| U9 | trust the photos | I get what I saw | A dish with a price has a real photo, or no photo |
| U10 | join her group | deals reach me | One tap opens the group in WhatsApp |
| U11 | use the page in English or dark mode | it suits me | Everything above works in both, and the directions flip |
| U12 | use the page without movement | it doesn't bother me | With "reduce motion" on, nothing slides by itself |

### Her
| # | As the owner I want to… | So that… | Done when |
|---|---|---|---|
| H1 | have old deals vanish | nobody asks for a finished price | A deal is gone after its last day |
| H2 | have the page stay fresh by itself | I don't have to touch it | The dishes change daily without anyone doing it |
| H3 | get more people in my group | I can tell them what's new | The card is on every visit to the home page |

### Manager (you)
| # | As the manager I want to… | So that… | Done when |
|---|---|---|---|
| M1 | add a deal with a photo, price and last day | it shows in the slider | It appears without touching the design (with the dashboard) |
| M2 | swap a category picture | real photos replace stock ones | One picture changes and nothing else moves |
| M3 | change the group link | a new link works if she resets it | The link is in settings, and an empty link hides the card |

---

## 5. Branding

**Feeling:** walking into a warm kitchen at night, with chocolate on the marble and something in the oven. Generous and homemade, not a delivery app.

**What carries the brand on this page**

| Element | How it is used |
|---|---|
| **Gold on chocolate** | The welcome banner, and the glow behind the deals |
| **The open chocolate box** | The four category pictures. It stays the signature of the site |
| **Her round gold stamp** | From her biscuit box. It fills the place of a missing photo, instead of the pot icon |
| **Rose** | Deal tags and gifts only |
| **Photos** | They do most of the work. Everything around them stays plain |

Colours and fonts don't change: cocoa, chocolate, gold, cream and rose, with Aref Ruqaa for headings and Tajawal for the rest. Her files spell the name two ways (السعادة and السعاده). The site always writes **صُنّاع السعادة**.

**When a dish has no photo:** a chocolate-coloured card with her gold stamp and the words «الصورة جاية». It should look planned, because many dishes will use it at first.

---

## 6. The words

| Place | Arabic | English |
|---|---|---|
| Search bar | دور على أكلة أو حلو | Search for a dish or a sweet |
| Before typing | جرّب تدور على | Try searching for |
| Close spelling | قصدك {بشاميل}؟ | Did you mean {Bechamel}? |
| Not found | مالقيناش «{بيتزا}»، بس ممكن يعجبك: | We don't have "{pizza}", but you may like: |
| Ask button | اسأل المطبخ على واتساب | Ask the kitchen on WhatsApp |
| Deals title | عروض سخنة | Hot deals |
| Title with no deals | اختيارات من المطبخ | Picks from the kitchen |
| Deal tag | عرض | Deal |
| Popular tag | الأكتر طلباً | Most ordered |
| Old price | بدل 350 | was 350 |
| Last day | لحد الخميس 24/12 | Until Thursday 24/12 |
| Deal button | اطلب العرض | Order this deal |
| See a category | شوف الكل | See all |
| No photo yet | الصورة جاية | Photo coming soon |
| Group title | انضم لجروب صُنّاع السعادة | Join our WhatsApp group |
| Group line | عشان توصلك العروض والأصناف الجديدة | Get new deals and new dishes |
| Group button | ادخل الجروب | Join the group |
| Group note | أعضاء الجروب بيشوفوا رقمك | Group members can see your number |

---

## 7. Motion

Made with Motion, the new name of Framer Motion. **Lively but warm:** things move like a hand placing a plate on the table. Nothing bounces, flashes or spins.

| Moment | What moves |
|---|---|
| Page opens | The name appears, one gold shine crosses it, and the search bar rises into place |
| Scrolling | Each section rises gently, once |
| Picture box | The four compartments fill one after another, like chocolates being placed |
| Dish grids | The four cards appear one by one, quickly |
| Deals | The middle photo grows and brightens, the side ones shrink and dim, and the glow changes softly |
| Touching a card | It presses in slightly. On a computer, the photo zooms a little under the mouse |
| Search | The bar glides to the top, and results slide in and reorder smoothly |
| Opening a dish | The photo grows from its card into the dish page |

**Limits**

- Nobody waits for an animation. Buttons work while things are still moving.
- Only the deals move by themselves.
- With "reduce motion" on, everything simply appears, and the deals wait to be swiped.

---

## 8. Phone, computer, languages, themes

- **Phone first.** One big deal photo with a piece of its neighbours, and two dishes per row.
- **Computer:** a wider page than now, about five deal photos, and four categories and four dishes per row. The deals pause under the mouse.
- **English** mirrors everything, including the direction of the deals.
- **Dark and light** both get checked. The gold glow is softer in light mode.
- **Reading over photos:** a dark shade at the bottom of each photo keeps the name and price readable.

---

## 9. When things go wrong

| Situation | What the client sees |
|---|---|
| No deals running | The slider shows picks from the kitchen under another title |
| Only one or two deals | Dishes fill the other places, without the deal tag |
| Slow internet | Soft chocolate shapes first, then photos. Name and price never wait for the photo |
| A photo fails | The gold stamp card |
| A dish sells out | It leaves the grid and the slider, and another takes its place |
| She is on holiday | Browsing works, deals can't be ordered, and the date she is back shows on top |
| The group link stops working | You empty the link in settings and the card disappears |

---

## 10. Photos

Your files are in `MEDIA`, beside the project folder. On 18 December 2026 I added 9 from her Facebook page, with names starting `fb-`. Without signing in, Facebook shows only 8 photos and the cover, so there may be more. Your own files were not renamed.

**Real food, can go on dishes**

| File | Use it for |
|---|---|
| `1محاش جاهز.jpeg` | محشي كرنب (confirm) |
| `محاش جاهز.jpeg` | محشي كوسة، فلفل، بادنجان, cut into separate photos (confirm the white ones) |
| `fb-peas-carrots-bags.jpg` | بسلة وجزر |
| `fb-peas-and-taro-bags.jpg` | بسلة, using the top part |
| `fb-taro-cubes-bags.jpg` | قلقاس. The older plan guessed لانشون, but it matches the قلقاس on her price list and deal poster (confirm) |
| `fb-cored-vegetables-for-mahshi.jpg` | كوسة، فلفل، بطاطس متقورة |

**Ask her first: is it her own photo?**

| File | What it shows |
|---|---|
| `fb-chocolate-names-box.jpg` | Box with two names. Facebook puts no AI label on it, but a near copy has one |
| `choclete .jpeg` | Three chocolate bars in bags. Could be the clean photo for the chocolate deal |
| The three `WhatsApp Image…` files | Biscuits and chocolate. The one ending in `(2)` carries an AI mark |

**Decoration only**

| File | Why |
|---|---|
| `fb-chocolate-birthday-set-AI.jpg`, `fb-chocolate-brand-box-AI.jpg`, `fb-chocolate-flower-card-AI.jpg` | Facebook labels them "AI content" |
| `home meal.jpg`, `Ready to cook.jpg`, `mahshi.jpg`, `choclete and gifts.jpeg` | Your four category covers. Pictures from Pinterest usually belong to someone, so replace them with her own before sharing the site widely |
| The three `عرض…` posters | Shown when a deal is opened |
| `fb-cover-brand.jpg` | Mood for the banner. Its text has mistakes |

**The biggest gap: أكل بيتي has no real photo at all.** All of its dishes would show the gold stamp. Four photos would change the page most: **بشاميل، جلاش، نجرسكو، كفتة داود باشا**. The photo guide for her is in [idea.md](idea.md), section 10.

---

## 11. Ask her

- [ ] Are the two deals still on, and until which day?
- [ ] How heavy is one bag in عرض الـ5?
- [ ] Was the chocolate really sold for 350 before? An old price is shown only if it is true
- [ ] بسكوت حبة كاملة: sizes and prices, and is it under حلويات or أكل صحي?
- [ ] Is she happy for strangers to join the group from the site? Anyone with the link can get in, and members see each other's numbers
- [ ] Which of the photos in section 10 are her own?
- [ ] Four photos of home meals

None of these blocks the build. A deal with no weight or last day simply waits.

---

## 12. Build order

| Step | What you get | Needs |
|---|---|---|
| **A. New look** | Welcome, search with suggestions, picture box, random 4 per category, group card, motion. The slider runs with the deals that are confirmed, added by hand like the menu | Nothing. Can start now |
| **B. Deals you control** | You add and end deals from your phone | The dashboard (phase 2) |
| **C. Real top orders** | The top 4 and «الأكتر طلباً» follow real orders | The cart (phase 3) |

**How we will know it works**

- A first-time visitor can name one deal and one dish after ten seconds on the page.
- Someone looking for بشاميل gets to it in under 10 seconds.
- No search ends on an empty page.
- On a normal phone connection, name, search and first deal show within about 3 seconds.
- It looks right at phone size in Arabic and English, light and dark.

**Not in this plan:** favourites per client, countdown timers, star ratings, voice search, and videos. A list of words people searched for and didn't find would help her decide what to cook. It can come later.

---

## 13. What this changes in the older plans

| Older plan | Now, on the home page |
|---|---|
| Home starts with أكل النهارده, then categories | Starts with search and deals |
| Search only on the menu page | Also on the home page. The menu keeps its own |
| Products are always rows | 2x2 cards here. The menu keeps rows, so prices stay easy to compare |
| Motion is quiet | Lively but warm |
| Real photos only | Still true for dishes. Covers and banners may use others for now |
| Offers come in phase 4 | The slider comes first, and the dashboard part follows |

Three numbers are my defaults, so change them if you like: 4 seconds per photo, 30 days of orders, and 3 orders to enter the top 4.
