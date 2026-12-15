import { chromium } from '@playwright/test';

// A browser draws it because Next.js's own image generator does not join Arabic letters reliably.
const html = `<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Aref+Ruqaa:wght@700&family=Tajawal:wght@500&display=block">
<style>
  body { margin: 0; width: 1200px; height: 630px; display: grid; place-content: center; justify-items: center;
         background: #fbf6ec; color: #2b1b14; box-shadow: inset 0 0 0 14px #fbf6ec, inset 0 0 0 17px #8a6a1f; }
  svg { width: 210px; }
  h1 { font: 700 112px/1.5 'Aref Ruqaa'; margin: 0; color: #8a6a1f; }
  p { font: 500 44px/1.5 'Tajawal'; margin: 0; }
</style></head><body>
<svg viewBox="50 24 100 84"><path fill="#4a2c1d" stroke="#8a6a1f" stroke-width="3"
  d="M100 102 C72 86 52 68 57 46 C62 26 90 24 100 48 C110 24 138 26 143 46 C148 68 128 86 100 102 Z"/></svg>
<h1>صُنّاع السعادة</h1><p>حلويات شوكولاتة وأكلات بيتية</p></body></html>`;

async function main() {
  const browser = await chromium.launch({ channel: 'chrome' });
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  await page.setContent(html, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: 'public/share.png' });
  await browser.close();
}

main();
