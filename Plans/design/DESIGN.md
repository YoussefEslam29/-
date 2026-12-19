---
version: alpha
name: Sonaa El Saada
description: Home kitchen and handmade chocolate in Alexandria. Arabic first, right to left, phone first.
colors:
  primary: "#8A6A1F"
  secondary: "#4A2C1D"
  tertiary: "#A94E5E"
  neutral: "#FBF6EC"
  light:
    background: "#FBF6EC"
    surface: "#FFFDF8"
    text: "#2B1B14"
    muted: "#6E5A4B"
    accent: "#8A6A1F"
    on-accent: "#FBF6EC"
    line: "#E6D7BC"
    offer: "#A94E5E"
  dark:
    background: "#2B1B14"
    surface: "#3B2419"
    text: "#FBF6EC"
    muted: "#CDBBA8"
    accent: "#C9A24B"
    on-accent: "#2B1B14"
    line: "#5C4024"
    offer: "#E08D9C"
typography:
  display:
    fontFamily: Aref Ruqaa
    fontSize: 32px
    fontWeight: 700
    lineHeight: 1.5
  heading:
    fontFamily: Aref Ruqaa
    fontSize: 24px
    fontWeight: 700
    lineHeight: 1.5
  body:
    fontFamily: Tajawal
    fontSize: 16px
    fontWeight: 400
    lineHeight: 1.7
  price:
    fontFamily: Tajawal
    fontSize: 18px
    fontWeight: 700
    lineHeight: 1.4
  label:
    fontFamily: Tajawal
    fontSize: 13px
    fontWeight: 500
    lineHeight: 1.4
rounded:
  sm: 8px
  md: 14px
  lg: 22px
  full: 999px
spacing:
  xs: 4px
  sm: 8px
  md: 16px
  lg: 24px
  xl: 40px
---

## Overview

صُنّاع السعادة is one woman's home kitchen: home-cooked food, ready-to-cook vegetables, handmade chocolate and sweets. It should feel homemade, generous, clean and a little special, never like a delivery app or a fast food chain. Visitors arrive on a phone from Facebook or WhatsApp, look at the food, and send an order on WhatsApp.

## Colors

Chocolate and gold, taken from her logo. Light mode is warm cream with deep gold, so gold text stays readable. Dark mode is cocoa brown with brighter gold. Never pure black or pure white. Rose is only for offers, gifts and the small outlined tags: عرض، خلص النهارده، محتاج حجز.

## Typography

Aref Ruqaa for headings, used sparingly. Tajawal for everything else. English headings use Cormorant Garamond. Arabic never gets letter spacing or all caps.

## Layout

Right to left. One column on phones with 16px side margins. A bottom bar with four items: الرئيسية، المنيو، السلة، واتساب. Product lists are rows, photo on the right, so prices line up and are easy to compare.

## Elevation & Depth

Mostly flat. Separate things with thin warm lines. One soft shadow only, under the bottom bar and bottom sheets.

## Shapes

Gently rounded, like a molded chocolate: 14px cards, 22px bottom sheets, round add buttons.

## Motion & Micro-interaction

The home page is livelier than the rest. [HOME_UI.md](../HOME_UI.md), section 7, wins there.

Quiet. Items fade up once. An added product flies to the cart. Sheets slide from the bottom. All of it turns off when the phone asks for reduced motion.

## Voice & Content Strategy

Warm, simple Egyptian Arabic. Buttons say exactly what happens: ابعت الطلب على واتساب، ضيف للسلة. A missing price reads السعر على واتساب. Sold out reads خلص النهارده.

## Components

The home categories are compartments of an open chocolate box: one framed box, thin gold dividers, a photo and name in each compartment. This is the one decorative idea. Everything else stays plain.

## Do's and Don'ts

- Do keep tap targets at least 44px.
- Do show real-looking home food on plain plates in daylight.
- Don't add ratings stars, delivery timers, login buttons or online payment.
- Don't use gradients on buttons, glass effects or neon.
- Don't invent prices; show 000 ج.م in mockups.
