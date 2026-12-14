# Google Stitch prompts — صُنّاع السعادة

## Before you start

1. Open Stitch, start a new project and choose **mobile** as the device type.
2. Attach [DESIGN.md](DESIGN.md) (colours, fonts, rules) and her logo picture.
3. Paste **Prompt 1**. Fix the Home screen until you like it, because the other screens copy it.
4. Send the screen prompts **one at a time**. For fixes, change one or two things per message.

Google's guide asks for exactly this: start broad, then work screen by screen ([Effective Prompting](https://stitch.withgoogle.com/docs/learn/prompting/)). I have not run these prompts in Stitch, so expect to adjust them.

The prices are `000` and the photos are stand-ins on purpose. Neither goes on the real site.

---

## Prompt 1 — the app and the Home screen

```
Design a mobile website for "صُنّاع السعادة", a home kitchen in Alexandria, Egypt, run by one woman. She sells home-cooked food, ready-to-cook vegetables, handmade chocolate and sweets. Customers browse, add to a cart, and send the order to her on WhatsApp. There are no accounts and no online payment.

Feel: homemade, warm, generous, clean, a little special. Like a family kitchen with a fine chocolate counter, not a delivery app.

Language and direction: Egyptian Arabic, right-to-left layout. Use my Arabic text exactly. No English and no lorem ipsum.

Theme: warm cream background #FBF6EC, cocoa text #2B1B14, deep gold #8A6A1F for buttons and accents, chocolate #4A2C1D, rose #A94E5E only for offers. Headings in Aref Ruqaa, everything else in Tajawal. 14px rounded cards.

Screen: Home, top to bottom.
1. Header: the name "صُنّاع السعادة" on the right; language button "EN" and a light/dark button on the left.
2. Line under it: "صناعة الطعم... وصناعة اللحظة"
3. Section "أكل النهارده": two dish cards side by side, each with a photo, name, "000 ج.م" and a round add button. Sample dishes: "محشي مشكل", "مكرونة بالفراخ".
4. Categories shown as the compartments of an open chocolate box: one framed box with thin gold dividers, four compartments, each with a photo and a name: "أكل بيتي", "جاهز على التسوية", "شوكولاتة وهدايا", "حلويات".
5. An offer card with a rose badge "عرض" and the old price crossed out.
6. A card: "عايز حاجة مخصوص؟" with the line "شوكولاتة بالأسامي لأعياد الميلاد والمناسبات" and a button "اطلب مخصوص".
7. Two short customer reviews.
8. Bottom bar: "الرئيسية", "المنيو", "السلة" with a count badge, "واتساب".

No star ratings, no delivery timer, no login button.
```

---

## Prompt 2 — Category page

```
New screen, same header, bottom bar and theme as Home: the category "جاهز على التسوية".
A search field "دور على أكلة أو حلو", then category chips with this one selected.
A list of product rows, photo on the right: "بسلة", "بسلة وجزر", "كوسة متقورة للمحشي", "فلفل متقور", "بطاطس متقورة".
Each row has a name, "يبدأ من 000 ج.م" and a round add button.
Show one row as sold out with the tag "خلص النهارده" and no add button, and one with "السعر على واتساب".
```

## Prompt 3 — Product page

```
New screen, same theme: product "شوكولاتة بالأسامي".
Large photo of a box of handmade chocolate with names on it.
Name, short description, size choices as selectable chips: "علبة صغيرة", "علبة وسط", "علبة كبيرة", each with "000 ج.م".
A tag "محتاج حجز قبلها بيومين". A quantity stepper.
A wide button fixed at the bottom "ضيف للسلة" with the total, and a small share button.
```

## Prompt 4 — Cart and order

```
New screen, same theme: "السلة".
Item rows with quantity steppers and prices, one item showing "السعر على واتساب". Total "000 ج.م" with the line "+ صنف لسه هيتحدد سعره", and "التوصيل بيتحدد على واتساب".
A form: "الاسم", "العنوان", "عايز الطلب يوم إيه؟" as a date field, payment as two large choices "كاش عند الاستلام" and "إنستاباي", and "ملاحظة (اختياري)".
One large button "ابعت الطلب على واتساب" with a WhatsApp icon, and under it a small link "انسخ الطلب".
```

## Prompt 5 — Occasion request

```
New screen, same theme: "اطلب مخصوص".
Occasion chips: "عيد ميلاد", "خطوبة", "سبوع", "مناسبة تانية".
Fields: "الأسامي اللي تتكتب", "محتاجها يوم إيه؟", "لكام شخص؟", "الميزانية التقريبية", "تفاصيل تانية".
Button "ابعت على واتساب" and the line "لو عندك صورة للشكل اللي في بالك ابعتها في الشات".
```

## Prompt 6 — About and contact

```
New screen, same theme: "عن المطبخ".
A warm photo of hands preparing food, three lines of story as placeholder Arabic text, "بنوصّل في إسكندرية", "الدفع: كاش عند الاستلام أو إنستاباي", a WhatsApp button, a call button, a Facebook link, and a short privacy note "مش بنحفظ بياناتك عندنا".
```

## Prompt 7 — Her screen (the most important admin screen)

```
New screen, same theme, for the cook herself, who is busy and not used to apps. Arabic, very large text and buttons, no bottom bar, no menus.
Title "أهلاً بيكي". Three big tiles stacked: "خلص" with the line "علّمي على الحاجة اللي خلصت", "أكل النهارده" with "اختاري اللي اتطبخ", and "إجازة" with "وقفي الطلبات كام يوم" and a switch.
A small quiet link "المزيد" at the bottom.
```

## Prompt 8 — Manager dashboard and add product

```
Two new screens, same theme, plain and practical, Arabic right-to-left.
Screen A "المنتجات": search, category filter, product rows with thumbnail, price, edit and hide buttons, and a floating button "ضيف منتج". Tabs: "المنتجات", "الأقسام", "العروض", "الآراء", "الإعدادات".
Screen B "منتج جديد": photo upload area "صوّري أو اختاري صورة", "اسم المنتج", "القسم", a repeatable size and price row, "محتاج كام يوم حجز؟", optional English name, and a button "حفظ".
```

---

## Follow-up prompts

```
Make a dark mode version of the Home screen: background #2B1B14, cards #3B2419, text #FBF6EC, accents #C9A24B. Keep the layout and photos exactly the same.
```

```
Make an English left-to-right version of the Home screen. Mirror the layout. Headings in Cormorant Garamond.
```

```
On the Cart screen, show the empty state: a simple gold line drawing of a cooking pot with a heart-shaped steam above it, the text "السلة لسه فاضية... تعالى شوف عملنا إيه", and a button "شوف المنيو".
```

```
Show the Home screen as a desktop web page. Keep it right-to-left, centre the content at a comfortable width, and move the bottom bar links to the header.
```

## If Stitch gets it wrong

| Problem | Send |
|---|---|
| Layout reads left to right | `Flip the whole layout to right-to-left: title on the right, photos on the right, back arrow pointing right.` |
| Arabic looks broken or letters are separated | `Use the Tajawal font for all Arabic text, with no letter spacing.` |
| It invents English text | `Replace all English text with the Arabic text I gave.` |
| It looks like a delivery app | `Make it calmer and more homemade: more cream space, fewer badges, no promotional banners.` |
| Screens don't match | `Use the same header, bottom bar, card style and buttons as the Home screen.` |
