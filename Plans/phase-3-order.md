# Phase 3: order

**Date:** 19 December 2026 · **Goes with:** [technical.md](technical.md) section 7, [idea.md](idea.md) sections 5 and 12.

**Done when:** a real test order arrives on WhatsApp complete.

## How it works

1. «ضيف للسلة» on a dish page, and a round + on every card and row. A dish with several sizes opens a sheet to choose one.
2. The cart lives on the client's phone (`localStorage`), shared between open tabs.
3. `/cart` asks the server for today's prices. It marks a changed price, and a dish that ran out or left the menu has to be removed before sending.
4. Name and address are required. The date is required only when a dish needs notice, and earlier days cannot be picked.
5. The message is built on the phone, always in Arabic. The button is a normal link to `wa.me`.
6. «انسخ الطلب» and the phone number are the backup. «امسح بياناتي» erases everything saved on the phone.
7. When she is on holiday, a banner shows the day she is back, and no order button works.

## Decisions

- Earliest day: today in Cairo plus the longest notice in the cart. Holiday ends at the start of the return date.
- The cart is not emptied when WhatsApp opens, because nobody knows if the message was sent. A button offers to empty it.
- The whole message travels inside the link. Past 6,000 characters the page tells the client to copy the order instead.
- Pressing the order button adds 1 to each dish in the order (no names, no quantity). This feeds the top 4.
- The privacy line now says what is kept on the phone and what is counted.

## Tasks

- [ ] 1. Rules with tests: cart changes, checking against the menu, totals, dates, the message
- [ ] 2. Cart store, add button, size sheet, fly-to-cart
- [ ] 3. `/cart` page and `/api/cart`
- [ ] 4. Holiday banner and paused ordering
- [ ] 5. Cart in the phone bar and the top bar
- [ ] 6. Browser tests: an order in both languages, a changed price, a sold-out dish, notice dates, holiday
- [ ] 7. Full check, commit
- [ ] 8. **With you:** send one real order from a real phone, and one with 30 dishes
