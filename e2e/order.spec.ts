import { expect, test, type Page } from '@playwright/test';

/** The bottom bar's link to the cart, with the number on it. */
const cartLink = (page: Page) => page.getByRole('navigation').getByRole('link', { name: /السلة/ });
const sendLink = (page: Page) => page.getByRole('link', { name: 'ابعت الطلب على واتساب' });
/** The text WhatsApp would open with. */
const message = async (page: Page) => new URL((await sendLink(page).getAttribute('href'))!).searchParams.get('text');

/** WhatsApp itself never opens in a test. */
test.beforeEach(({ page }) => page.route(/wa\.me/, (route) => route.abort()));

async function fillIn(page: Page) {
  await page.getByLabel('الاسم').fill('منى');
  await page.getByLabel('العنوان').fill('سموحة، شارع فوزي معاذ');
}

test('an order from the dish page to the WhatsApp message', async ({ page }) => {
  await page.goto('/p/bechamel');
  await page.getByRole('radio', { name: /قالب لـ 4 أفراد/ }).check({ force: true });
  await page.getByRole('button', { name: 'زوّد بشاميل' }).click();
  await page.getByRole('button', { name: 'ضيف للسلة · 520 ج.م' }).click();
  await expect(page.getByRole('status').filter({ hasText: 'بشاميل اتضاف للسلة' })).toBeVisible();
  await expect(cartLink(page)).toContainText('2');

  await page.goto('/p/peas');
  await page.getByRole('button', { name: /^ضيف للسلة/ }).click();
  await page.getByRole('link', { name: 'شوف السلة' }).click();
  await expect(page.getByRole('heading', { name: 'السلة', level: 1 })).toBeVisible();
  await fillIn(page);
  await page.getByText('إنستاباي', { exact: true }).click();
  await page.getByLabel('ملاحظة (اختياري)').fill('من غير شطة');

  await expect.poll(() => message(page)).toBe(`أهلاً صناع السعادة 👋
ممكن أطلب:
• 2 × بشاميل (قالب لـ 4 أفراد) — 520 ج.م
• 1 × بسلة (كيلو صافي) — 150 ج.م

الإجمالي: 670 ج.م
التوصيل: هيتحدد

الاسم: منى
العنوان: سموحة، شارع فوزي معاذ
الدفع: إنستاباي
ملاحظة: من غير شطة`);
  await expect(sendLink(page)).toHaveAttribute('href', /^https:\/\/wa\.me\/201210582937\?text=/);
});

test('in English the page is English and the message is still Arabic', async ({ page }) => {
  await page.goto('/en/p/peas');
  await page.getByRole('button', { name: 'Add to cart · EGP 150' }).click();
  await page.getByRole('link', { name: 'See the cart' }).click();
  await expect(page).toHaveURL(/\/en\/cart$/);
  await page.getByLabel('Name').fill('Mona');
  await page.getByLabel('Address').fill('Smouha');
  const send = page.getByRole('link', { name: 'Send the order on WhatsApp' });
  await expect(send).toHaveAttribute('href', /text=/);
  const text = new URL((await send.getAttribute('href'))!).searchParams.get('text');
  expect(text).toContain('• 1 × بسلة (كيلو صافي) — 150 ج.م');
  expect(text).toContain('الاسم: Mona');
});

test('the + adds a dish with one size, and asks which one when there are several', async ({ page }) => {
  await page.goto('/menu/home');
  await page.getByRole('button', { name: 'ضيف نجرسكو للسلة' }).click();
  await expect(cartLink(page)).toContainText('1');

  await page.getByRole('button', { name: 'ضيف بشاميل للسلة' }).click();
  const sheet = page.getByRole('dialog', { name: 'بشاميل' });
  await expect(sheet).toBeVisible();
  await sheet.getByRole('button', { name: /^ضيف للسلة/ }).click();
  await expect(sheet).toBeHidden();
  await expect(cartLink(page)).toContainText('2');
  await expect(page).toHaveURL(/\/menu\/home$/);
});

test('nothing is sent without a name and an address', async ({ page }) => {
  await page.goto('/p/peas');
  await page.getByRole('button', { name: /^ضيف للسلة/ }).click();
  await page.goto('/cart');
  await sendLink(page).click();
  await expect(page.getByText('اكتب اسمك')).toBeVisible();
  await expect(page.getByText('اكتب العنوان')).toBeVisible();
  await expect(page.getByLabel('الاسم')).toBeFocused();
  await expect(page).toHaveURL(/\/cart$/);
  await expect(page.getByText('بعت الطلب؟')).toBeHidden();

  await fillIn(page);
  await expect(page.getByText('اكتب اسمك')).toBeHidden();
  // The cart stays, because nobody knows if the message went out. The page offers to empty it.
  await sendLink(page).click({ noWaitAfter: true });
  await page.goto('/cart');
  await expect(page.getByText('بعت الطلب؟')).toBeVisible();
  await page.getByRole('button', { name: 'فضّي السلة' }).click();
  await expect(page.getByText('السلة لسه فاضية')).toBeVisible();
});

test('the cart and the details stay on the phone until they are erased', async ({ page, context }) => {
  const sentToSite: string[] = [];
  context.on('request', (request) => {
    if (request.url().includes('localhost')) sentToSite.push(decodeURIComponent(request.url()) + (request.postData() ?? ''));
  });
  await page.goto('/p/peas');
  await page.getByRole('button', { name: /^ضيف للسلة/ }).click();
  await page.goto('/cart');
  await fillIn(page);
  await page.reload();
  await expect(page.getByLabel('الاسم')).toHaveValue('منى');
  await expect(page.getByLabel('العنوان')).toHaveValue('سموحة، شارع فوزي معاذ');

  // Another tab shows a change at once.
  const other = await context.newPage();
  await other.goto('/menu/ready');
  await expect(cartLink(other)).toContainText('1');
  await page.getByRole('button', { name: 'زوّد بسلة' }).click();
  await expect(cartLink(other)).toContainText('2');

  await page.getByRole('button', { name: 'امسح بياناتي' }).click();
  await page.getByRole('button', { name: 'أيوه، امسح' }).click();
  await expect(page.getByText('بياناتك اتمسحت.')).toBeVisible();
  expect(await page.evaluate(() => Object.keys(localStorage).filter((key) => key.startsWith('sonaa')))).toEqual([]);
  expect(sentToSite.join('\n')).not.toMatch(/منى|سموحة/);
});

test('the minus takes a dish out, and copying gives the whole order', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/menu/ready');
  for (const name of ['بسلة', 'خرشوف متنضف']) await page.getByRole('button', { name: `ضيف ${name} للسلة`, exact: true }).click();
  await page.goto('/cart');
  await page.getByRole('button', { name: 'شيل خرشوف متنضف' }).click();
  await expect(page.getByText('خرشوف متنضف')).toBeHidden();
  await fillIn(page);
  await page.getByRole('button', { name: 'انسخ الطلب' }).click();
  await expect(page.getByRole('button', { name: 'الطلب اتنسخ' })).toBeVisible();
  const copied = await page.evaluate(() => navigator.clipboard.readText());
  expect(copied.replace(/\r/g, '')).toBe(await message(page));
});

test('without an answer about the prices nothing can be sent, and trying again works', async ({ page }) => {
  await page.goto('/p/peas');
  await page.getByRole('button', { name: /^ضيف للسلة/ }).click();
  await page.route('**/api/cart*', (route) => route.abort());
  await page.goto('/cart');
  await expect(page.getByRole('alert').filter({ hasText: 'مقدرناش نراجع الأسعار' })).toBeVisible();
  await expect(sendLink(page)).toBeHidden();
  await page.unroute('**/api/cart*');
  await page.getByRole('button', { name: 'جرّب تاني' }).click();
  await expect(sendLink(page)).toBeVisible();
});

test('a damaged saved cart opens as an empty one', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('sonaa-cart', '{"broken'));
  await page.goto('/cart');
  await expect(page.getByText('السلة لسه فاضية')).toBeVisible();
});

test('a special request becomes a message, and needs a day that is not over', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: 'اطلب مخصوص' }).click();
  await expect(page).toHaveURL(/\/occasions$/);
  const send = page.getByRole('link', { name: 'ابعت على واتساب' });
  await send.click();
  await expect(page.getByText('اختار اليوم')).toBeVisible();
  const day = page.getByLabel('محتاجها يوم إيه؟');
  await expect(day).toBeFocused();
  await day.fill('2020-01-01');
  await expect(page.getByText(/اليوم ده بدري/)).toBeVisible();
  await day.fill('2099-12-17');
  await page.getByText('سبوع', { exact: true }).click();
  await page.getByLabel('الأسامي اللي تتكتب (اختياري)').fill('سارة');
  await page.getByLabel('لكام شخص؟ (اختياري)').fill('20');
  const text = new URL((await send.getAttribute('href'))!).searchParams.get('text');
  expect(text).toContain('المناسبة: سبوع\nالأسامي: سارة\nالميعاد: الخميس 17/12\nعدد الأشخاص: 20');
});

test('counting takes known words only, and always answers the same', async ({ request }) => {
  for (const data of ['{"event":"visit"}', 'nonsense', '{"event":"send","products":["no-such-dish"]}', 'x'.repeat(9000)]) {
    expect((await request.post('/api/count', { data })).status()).toBe(204);
  }
});

test.describe('on a computer', () => {
  test.use({ viewport: { width: 1280, height: 800 }, isMobile: false });

  test('the cart is in the top bar', async ({ page }) => {
    await page.goto('/p/peas');
    await page.getByRole('button', { name: /^ضيف للسلة/ }).click();
    await expect(page.getByRole('banner').getByRole('link', { name: /السلة/ })).toContainText('1');
    await page.getByRole('banner').getByRole('link', { name: /السلة/ }).click();
    await expect(page).toHaveURL(/\/cart$/);
  });
});
