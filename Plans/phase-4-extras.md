# Phase 4: extras

**Date:** 19 December 2026 · **Goes with:** [idea.md](idea.md) section 5.2, [HOME_UI.md](HOME_UI.md) step C.

**Done when:** expiring things expire by themselves.

## What it adds

| Part | Where | Ends by itself |
|---|---|---|
| أكل النهارده | Home, between the deals and the picture box | At midnight in Cairo |
| Offers with a first and last day | Slider and `/deals/[id]` | After the last day |
| Reviews | Home, after "something special" | No |
| Occasion request | `/occasions`, opened by «اطلب مخصوص» | – |
| Real top orders | Four dishes per category, and «الأكتر طلباً» in the slider | Looks at the last 30 days |
| Numbers | Your dashboard | – |

## Decisions

- A dish needs at least 3 orders in 30 days to count as popular. Other places stay random, as now. Nothing is called popular when it isn't.
- Counts are per day, event and dish. No address, phone, cookie or device is kept.
- A visit is counted once per open tab.
- A review can be published only when the box "the client agreed" is ticked. There is no star rating.
- The occasion form has no picture upload. The client sends pictures in the chat.

## Tasks

- [x] 1. Rules with tests: today's dishes, top dishes, slides, occasion message, counting
- [x] 2. Counters and `/api/count`
- [x] 3. Today's dishes and top orders on the home page
- [x] 4. Reviews: dashboard and home page
- [x] 5. `/occasions`
- [x] 6. Numbers box
- [x] 7. Browser tests, full check, commit
