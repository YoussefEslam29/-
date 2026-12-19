import { readFileSync } from 'node:fs';
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Browser, type Page } from '@playwright/test';
import { RUN_FILE, type Run } from './run';

// One after the other: each step builds on the one before.
test.describe.configure({ mode: 'serial' });

const run = () => JSON.parse(readFileSync(RUN_FILE, 'utf8')) as Run;
const stateOf = (who: keyof Run) => `e2e/.auth/${who}.json`;

async function signIn(page: Page, phone: string, password: string) {
  await page.goto('/admin');
  await page.getByLabel('رقم الموبايل').fill(phone);
  await page.getByLabel('كلمة السر', { exact: true }).fill(password);
  await page.getByRole('button', { name: 'دخول' }).click();
}

/** A phone where this person is already signed in. */
// The photos of the made-up Cloudinary account are not asked for over the internet.
async function open(browser: Browser, storageState?: string): Promise<Page> {
  const context = await browser.newContext({ storageState });
  await context.route('https://res.cloudinary.com/**', (route) => route.abort());
  return context.newPage();
}

const as = (browser: Browser, who: keyof Run) => open(browser, stateOf(who));

/** A 600 x 400 picture, made in the browser so it is a real one. */
async function photo(page: Page): Promise<{ name: string; mimeType: string; buffer: Buffer }> {
  const data = await page.evaluate(() => {
    const canvas = document.createElement('canvas');
    [canvas.width, canvas.height] = [3200, 2400];
    const pen = canvas.getContext('2d')!;
    pen.fillStyle = '#a94e5e';
    pen.fillRect(0, 0, 3200, 2400);
    return canvas.toDataURL('image/jpeg');
  });
  return { name: 'IMG_1.jpg', mimeType: 'image/jpeg', buffer: Buffer.from(data.split(',')[1], 'base64') };
}

// Next.js keeps the last pages in the document, hidden. Their boxes are not the ones to use.
const fileBox = (page: Page) => page.locator('input[type=file]:visible');
const PHOTO = 'https://res.cloudinary.com/test-cloud/image/upload/v1/sonaa/new.jpg';

test.describe('signed out', () => {
  test('every admin page leads to the sign-in page', async ({ page }) => {
    for (const path of ['sold-out', 'today', 'away', 'more', 'products', 'products/new', 'products/peas', 'categories', 'offers', 'reviews', 'settings']) {
      await page.goto(`/admin/${path}`);
      await expect(page.getByRole('heading', { name: 'دخول المطبخ' }), path).toBeVisible();
      await expect(page, path).toHaveURL(/\/admin$/);
    }
    await page.goto('/en/admin/products');
    await expect(page.getByRole('heading', { name: 'Kitchen sign-in' })).toBeVisible();
    await expect(page).toHaveURL(/\/en\/admin$/);
  });

  test('a wrong password is refused', async ({ page }) => {
    await signIn(page, run().manager.phone, 'not the password');
    await expect(page.getByRole('alert').filter({ hasText: 'مش مظبوطين' })).toBeVisible();
  });

  test('nobody can make an account', async ({ request }) => {
    const account = { email: 'a@b.co', password: 'long enough 1', name: 'A', username: '01111111111' };
    const response = await request.post('/api/auth/sign-up/email', { data: account });
    expect(response.status()).toBeGreaterThanOrEqual(400);
  });
});

test('signing in works with the number written any way', async ({ page }) => {
  const { owner, manager } = run();
  await signIn(page, '٠١٠٠٠٠٠٠٠٠١', owner.password);
  await expect(page.getByRole('heading', { name: 'أهلاً منى' })).toBeVisible();
  await page.context().storageState({ path: stateOf('owner') });

  await page.getByRole('button', { name: 'خروج' }).click();
  await expect(page.getByRole('heading', { name: 'دخول المطبخ' })).toBeVisible();
  await signIn(page, `+20 ${manager.phone.slice(1)}`, manager.password);
  await expect(page.getByRole('heading', { name: 'أهلاً يوسف' })).toBeVisible();
  await page.context().storageState({ path: stateOf('manager') });
});

test('signing out really ends the session', async ({ browser }) => {
  // Her first session was closed above, so the saved cookie is worth nothing now.
  const page = await as(browser, 'owner');
  await page.goto('/admin/sold-out');
  await expect(page.getByRole('heading', { name: 'دخول المطبخ' })).toBeVisible();
  await signIn(page, run().owner.phone, run().owner.password);
  await expect(page.getByRole('heading', { name: 'أهلاً منى' })).toBeVisible();
  await page.context().storageState({ path: stateOf('owner') });
});

test.describe('her phone', () => {
  test('shows three switches and nothing of the manager', async ({ browser }) => {
    const page = await as(browser, 'owner');
    await page.goto('/admin');
    for (const name of ['خلص', 'أكل النهارده', 'إجازة']) {
      const tile = page.getByRole('main').getByRole('link', { name: new RegExp(`^${name}`) });
      await expect(tile).toBeVisible();
      expect((await tile.boundingBox())!.height).toBeGreaterThanOrEqual(100);
    }
    await expect(page.getByRole('navigation', { name: 'أقسام لوحة التحكم' })).toHaveCount(0);
    for (const path of ['products', 'products/peas', 'categories', 'offers', 'reviews', 'settings']) {
      await page.goto(`/admin/${path}`);
      await expect(page.getByRole('heading', { name: 'أهلاً منى' }), path).toBeVisible();
    }
  });

  test('marks a dish sold out in two taps, and the site shows it', async ({ browser }) => {
    const page = await as(browser, 'owner');
    await page.goto('/admin');
    await page.getByRole('link', { name: /^خلص/ }).click();
    const dish = page.getByRole('button', { name: /بسلة وجزر/ });
    await dish.click();
    await expect(dish).toHaveAttribute('aria-pressed', 'true');
    await expect(page.getByRole('status').filter({ hasText: 'اتحفظ' })).toBeVisible();

    const client = await open(browser);
    await client.goto('/p/peas-carrots');
    await expect(client.getByRole('main').getByText('خلص', { exact: true })).toBeVisible();

    await dish.click();
    await expect(dish).toHaveAttribute('aria-pressed', 'false');
    await expect.poll(async () => {
      await client.reload();
      return client.getByRole('main').getByText('خلص', { exact: true }).count();
    }).toBe(0);
  });

  test('marks what she cooked today, and it opens the home page', async ({ browser }) => {
    const page = await as(browser, 'owner');
    await page.goto('/admin/today');
    const dish = page.getByRole('button', { name: /^رقاق/ });
    await dish.click();
    await expect(dish).toHaveAttribute('aria-pressed', 'true');
    await expect(page.getByRole('status').filter({ hasText: 'اتحفظ' })).toBeVisible();

    const client = await open(browser);
    await client.goto('/');
    const today = client.locator('section', { has: client.getByRole('heading', { name: 'أكل النهارده' }) });
    await expect(today.getByRole('link', { name: /رقاق/ })).toBeVisible();
    await expect(client.getByRole('main').locator('a[href="/p/roqaq"]')).toHaveCount(1);

    await dish.click();
    await expect(dish).toHaveAttribute('aria-pressed', 'false');
    await expect.poll(async () => {
      await client.reload();
      return client.getByRole('heading', { name: 'أكل النهارده' }).count();
    }).toBe(0);
  });

  test('a change that cannot be saved goes back and says so', async ({ browser }) => {
    const page = await as(browser, 'owner');
    await page.goto('/admin/sold-out');
    const dish = page.getByRole('button', { name: /بشاميل/ });
    await page.route('**/admin/sold-out', (route) => (route.request().method() === 'POST' ? route.abort() : route.continue()));
    await dish.click();
    await expect(page.getByRole('status').filter({ hasText: 'متحفظش' })).toBeVisible();
    await expect(dish).toHaveAttribute('aria-pressed', 'false');
  });

  test('pauses orders until a day and opens them again', async ({ browser }) => {
    const page = await as(browser, 'owner');
    await page.goto('/admin/away');
    await page.getByRole('button', { name: 'وقفي الطلبات' }).click();
    await expect(page.getByText('دي لازم تتكتب')).toBeVisible();
    await page.getByLabel('راجعين يوم إيه؟').fill('2020-01-01');
    await page.getByRole('button', { name: 'وقفي الطلبات' }).click();
    await expect(page.getByText('التاريخ ده مش مظبوط')).toBeVisible();

    await page.getByLabel('راجعين يوم إيه؟').fill('2099-12-31');
    await page.getByRole('button', { name: 'وقفي الطلبات' }).click();
    await expect(page.getByText('الخميس 31/12')).toBeVisible();
    await page.goto('/admin');
    await expect(page.getByText('الطلبات واقفة لحد الخميس 31/12')).toBeVisible();

    await page.goto('/admin/away');
    await page.getByRole('button', { name: 'افتحي الطلبات دلوقتي' }).click();
    await expect(page.getByRole('button', { name: 'وقفي الطلبات' })).toBeVisible();
  });

  test('adds a product with a photo, and clients see it', async ({ browser }) => {
    const page = await as(browser, 'owner');
    let sent = 0;
    await page.route('https://api.cloudinary.com/**', async (route) => {
      const body = route.request().postDataBuffer()!;
      sent = body.length;
      expect(body.includes('signature')).toBe(true);
      await route.fulfill({ json: { secure_url: PHOTO }, headers: { 'access-control-allow-origin': '*' } });
    });
    await page.goto('/admin');
    await page.getByRole('link', { name: 'المزيد' }).click();
    await page.getByRole('link', { name: 'ضيف منتج' }).click();
    await page.getByRole('button', { name: 'حفظ' }).click();
    await expect(page.getByLabel('اسم المنتج')).toBeFocused(); // the first box that needs fixing

    await fileBox(page).setInputFiles(await photo(page));
    await expect(page.getByRole('button', { name: 'شيل الصورة 1' })).toBeVisible();
    expect(sent).toBeGreaterThan(1000);
    await page.getByLabel('اسم المنتج').fill('فطيرة بالجبنة');
    await page.getByLabel('القسم').selectOption({ label: 'حلويات' });
    await page.getByLabel('الحجم', { exact: true }).fill('كبيرة');
    await page.getByLabel('السعر بالجنيه').fill('١٢٠');
    await page.getByRole('button', { name: 'حفظ' }).click();
    await page.getByRole('link', { name: 'على الموقع' }).click();

    await expect(page.getByRole('heading', { level: 1 })).toHaveText('فطيرة بالجبنة');
    await expect(page.getByRole('main')).toContainText('120 ج.م');
    // The category was empty, so it was hidden until now.
    await page.goto('/');
    await expect(page.getByRole('main').getByRole('link', { name: 'حلويات', exact: true })).toBeVisible();
  });

  test('a photo that fails to upload keeps what was typed', async ({ browser }) => {
    const page = await as(browser, 'owner');
    await page.route('https://api.cloudinary.com/**', (route) => route.abort());
    await page.goto('/admin/products/new');
    await page.getByLabel('اسم المنتج').fill('كيكة');
    await fileBox(page).setInputFiles(await photo(page));
    await expect(page.getByText('الصورة متحملتش')).toBeVisible();
    await expect(page.getByLabel('اسم المنتج')).toHaveValue('كيكة');
  });
});

test.describe('the manager', () => {
  test('changes a price and hides a dish', async ({ browser }) => {
    const page = await as(browser, 'manager');
    await page.goto('/admin/products');
    await page.getByRole('searchbox').fill('ملوخية متفرزة');
    await page.getByRole('link', { name: 'عدّل ملوخية متفرزة' }).click();
    const price = page.getByLabel('السعر بالجنيه');
    await expect(price).toHaveValue('50');
    await price.fill('غالي');
    await page.getByRole('button', { name: 'حفظ' }).click();
    await expect(page.getByText('السعر أرقام بس')).toBeVisible();
    await price.fill('55');
    await page.getByRole('button', { name: 'حفظ' }).click();
    await expect(page.getByRole('status').filter({ hasText: 'اتحفظ' })).toBeVisible();
    await page.goto('/p/molokhia');
    await expect(page.getByRole('main')).toContainText('55 ج.م');

    await page.goto('/admin/products');
    await page.getByRole('button', { name: 'اخفي ملوخية متفرزة' }).click();
    await expect(page.getByRole('status').filter({ hasText: 'اتحفظ' })).toBeVisible();
    await page.goto('/p/molokhia');
    await expect(page.getByRole('heading', { name: 'الصفحة دي مش موجودة' })).toBeVisible();
  });

  test('a form opened again shows what is stored now, not what it showed before', async ({ browser }) => {
    const page = await as(browser, 'manager');
    await page.goto('/admin/products');
    await page.getByRole('link', { name: 'عدّل سبانخ' }).click();
    await page.getByText('تفاصيل اختيارية').click();
    await expect(page.getByLabel('مخفي عن الزباين')).not.toBeChecked();
    await page.getByRole('link', { name: 'ارجع للقايمة' }).click();
    await page.getByRole('button', { name: 'اخفي سبانخ' }).click();
    await expect(page.getByRole('status').filter({ hasText: 'اتحفظ' })).toBeVisible();
    await page.getByRole('link', { name: 'عدّل سبانخ' }).click();
    await expect(page.getByLabel('مخفي عن الزباين')).toBeChecked();

    // And the form for a new one is empty again after adding.
    await page.goto('/admin/reviews/new');
    await page.getByLabel('الاسم الأول').fill('هدى');
    await page.getByLabel('قال إيه؟').fill('تسلم إيديكم');
    await page.getByRole('button', { name: 'حفظ' }).click();
    await expect(page.getByRole('link', { name: /هدى/ })).toContainText('مش منشور');
    await page.getByRole('link', { name: 'ضيف رأي' }).click();
    await expect(page.getByLabel('الاسم الأول')).toHaveValue('');
  });

  test('moves a category up, and one with products cannot be deleted', async ({ browser }) => {
    const page = await as(browser, 'manager');
    await page.goto('/admin/categories');
    await page.getByRole('button', { name: 'طلّع جاهز على التسوية' }).click();
    await expect(page.getByRole('main').locator('li').first()).toContainText('جاهز على التسوية');
    await page.goto('/menu');
    await expect(page.getByRole('main').locator('nav a').nth(1)).toHaveText('جاهز على التسوية');

    await page.goto('/admin/categories/ready');
    await page.getByRole('button', { name: 'مسح' }).click();
    await page.getByRole('button', { name: 'أيوه، امسح' }).click();
    await expect(page.getByRole('status').filter({ hasText: 'القسم فيه منتجات' })).toBeVisible();
  });

  test('adds an offer that waits for its details, then runs', async ({ browser }) => {
    const page = await as(browser, 'manager');
    await page.route('https://api.cloudinary.com/**', (route) =>
      route.fulfill({ json: { secure_url: PHOTO }, headers: { 'access-control-allow-origin': '*' } }));
    await page.goto('/admin/offers/new');
    await page.getByLabel('اسم العرض').fill('عرض الجمعة');
    await page.getByLabel('سعر العرض بالجنيه').fill('200');
    await page.getByRole('button', { name: 'حفظ' }).click();
    const row = page.getByRole('link', { name: /عرض الجمعة/ });
    await expect(row).toContainText('ناقص تفاصيل');

    await row.click();
    const form = page.locator('form:visible');
    await fileBox(page).first().setInputFiles(await photo(page));
    await expect(page.getByRole('button', { name: 'شيل الصورة 1' })).toBeVisible();
    await form.getByLabel('العرض فيه إيه؟').fill('4 أطباق');
    await form.getByLabel('آخر يوم').fill('2099-01-01');
    await form.getByLabel('السعر قبل العرض').fill('150');
    await page.getByRole('button', { name: 'حفظ' }).click();
    await expect(page.getByText('لازم يكون أعلى من سعر العرض')).toBeVisible();
    await form.getByLabel('السعر قبل العرض').fill('250');
    await page.getByRole('button', { name: 'حفظ' }).click();
    await expect(page.getByRole('status').filter({ hasText: 'اتحفظ' })).toBeVisible();
    await page.goto('/admin/offers');
    await expect(page.getByRole('link', { name: /عرض الجمعة/ })).toContainText('شغال');
    await page.goto('/');
    await expect(page.getByRole('region', { name: 'عروض سخنة' })).toContainText('عرض الجمعة');
  });

  test('changes the WhatsApp number and the words everywhere', async ({ browser }) => {
    const page = await as(browser, 'manager');
    await page.goto('/admin/settings');
    await page.getByLabel('رقم الواتساب').fill('010 1234 5678');
    await page.getByLabel('لينك جروب الواتساب').fill('');
    await page.getByLabel('عن المطبخ بالعربي').fill('حكاية المطبخ');
    await page.getByRole('button', { name: 'حفظ' }).click();
    await expect(page.getByRole('status').filter({ hasText: 'اتحفظ' })).toBeVisible();

    await page.goto('/about');
    await expect(page.getByRole('main')).toContainText('حكاية المطبخ');
    for (const link of await page.getByRole('link', { name: 'واتساب' }).all()) {
      await expect(link).toHaveAttribute('href', 'https://wa.me/201012345678');
    }
    await expect(page.getByRole('link', { name: 'ادخل الجروب' })).toHaveCount(0);
  });
});

// Last, because it locks signing in for five minutes.
test('a review shows only after the client agreed and it is published', async ({ browser }) => {
  const page = await as(browser, 'manager');
  const client = await open(browser);
  await page.goto('/admin/reviews/new');
  await page.getByLabel('الاسم الأول').fill('سلمى');
  await page.getByLabel('قال إيه؟').fill('المحشي تحفة');
  await page.getByRole('button', { name: 'حفظ' }).click();
  await page.getByRole('link', { name: /سلمى/ }).click();
  const form = page.locator('form:visible');
  await form.getByLabel('انشره على الموقع').check();
  await page.getByRole('button', { name: 'حفظ' }).click();
  await expect(form.locator('[aria-invalid="true"]')).toHaveCount(1);
  await client.goto('/');
  await expect(client.getByText('المحشي تحفة')).toHaveCount(0);

  await form.getByLabel(/وافق/).check();
  await page.getByRole('button', { name: 'حفظ' }).click();
  await expect(page.getByRole('status').filter({ hasText: 'اتحفظ' })).toBeVisible();
  await client.reload();
  await expect(client.getByRole('heading', { name: 'قالوا عن أكلنا' })).toBeVisible();
  await expect(client.getByText('المحشي تحفة')).toBeVisible();
});

test('the manager sees the numbers move, and she does not see them', async ({ browser }) => {
  const manager = await as(browser, 'manager');
  const row = (name: string) => manager.getByRole('row', { name: new RegExp(`^${name}`) }).getByRole('cell').first();
  const read = async (name: string) => { await manager.goto('/admin'); return Number(await row(name).textContent()); };
  const [visits, orders] = [await read('زيارات'), await read('طلبات')];

  const client = await open(browser);
  await client.route(/wa\.me/, (route) => route.abort());
  await client.goto('/p/okra');
  await client.getByRole('button', { name: /^ضيف للسلة/ }).click();
  await client.goto('/cart');
  await client.getByLabel('الاسم').fill('منى');
  await client.getByLabel('العنوان').fill('سموحة');
  await client.getByRole('link', { name: 'ابعت الطلب على واتساب' }).click({ noWaitAfter: true });
  await expect.poll(() => read('زيارات')).toBe(visits + 1);
  await expect.poll(() => read('طلبات')).toBe(orders + 1);
  await expect(manager.getByText('الأكتر طلباً في 30 يوم')).toBeVisible();

  const owner = await as(browser, 'owner');
  await owner.goto('/admin');
  await expect(owner.getByRole('heading', { name: 'أهلاً منى' })).toBeVisible();
  await expect(owner.getByText('أرقام الموقع')).toHaveCount(0);
});

test('an open cart follows the menu: a new price, a dish that ran out, days of notice, a holiday', async ({ browser }) => {
  const manager = await as(browser, 'manager');
  const client = await open(browser);
  const send = client.getByRole('link', { name: 'ابعت الطلب على واتساب' });
  const day = client.getByLabel(/عايز الطلب يوم إيه/);
  const saved = () => expect(manager.getByRole('status').filter({ hasText: 'اتحفظ' })).toBeVisible();

  for (const id of ['bechamel', 'okra']) {
    await client.goto(`/p/${id}`);
    await client.getByRole('button', { name: /^ضيف للسلة/ }).click();
  }
  await client.goto('/cart');
  await client.getByLabel('الاسم').fill('منى');
  await client.getByLabel('العنوان').fill('سموحة');
  await expect(send).toBeVisible();

  // The price goes up and the dish now needs two days.
  await manager.goto('/admin/products/bechamel');
  await manager.getByLabel('السعر بالجنيه').first().fill('175');
  await manager.getByLabel('محتاج كام يوم حجز؟').fill('2');
  await manager.getByRole('button', { name: 'حفظ' }).click();
  await saved();
  await client.reload();
  await expect(client.getByText('السعر اتغيّر. كان: 160 ج.م')).toBeVisible();
  await send.click();
  await expect(client.getByText(/اختار اليوم\. أقرب يوم/)).toBeVisible();
  await day.fill(await client.evaluate(() => new Date(Date.now() + 864e5).toISOString().slice(0, 10)));
  await send.click();
  await expect(client.getByText(/اليوم ده بدري/)).toBeVisible();
  await day.fill('2099-12-17');
  await expect(client.getByText(/اليوم ده بدري/)).toBeHidden();
  const text = new URL((await send.getAttribute('href'))!).searchParams.get('text');
  expect(text).toContain('بشاميل (قالب لفردين) — 175 ج.م');
  expect(text).toContain('الميعاد: الخميس 17/12');

  // It runs out.
  await manager.goto('/admin/sold-out');
  await manager.getByRole('button', { name: /^بشاميل/ }).click();
  await saved();
  await client.reload();
  await expect(client.getByText('خلص، مش هينفع يتبعت مع الطلب')).toBeVisible();
  await expect(client.getByRole('button', { name: 'ابعت الطلب على واتساب' })).toBeDisabled();
  await client.getByRole('button', { name: 'شيل بشاميل' }).click();
  await expect(send).toBeVisible();
  await client.goto('/p/bechamel');
  await expect(client.getByRole('button', { name: /^ضيف للسلة/ })).toHaveCount(0);

  // She goes away.
  await manager.goto('/admin/away');
  await manager.getByLabel('راجعين يوم إيه؟').fill('2099-12-17');
  await manager.getByRole('button', { name: 'وقفي الطلبات' }).click();
  await saved();
  await client.goto('/menu/ready');
  await expect(client.getByText('والطلبات راجعة يوم الخميس 17/12')).toBeVisible();
  await expect(client.getByRole('button', { name: /للسلة$/ })).toHaveCount(0);
  await client.goto('/cart');
  await expect(client.getByRole('button', { name: 'ابعت الطلب على واتساب' })).toBeDisabled();
  await client.goto('/deals/test-deal');
  await expect(client.getByRole('heading', { name: 'عرض التجربة' })).toBeVisible();
  await expect(client.getByRole('link', { name: 'اطلب العرض' })).toHaveCount(0);

  await manager.reload();
  await manager.getByRole('button', { name: 'افتحي الطلبات دلوقتي' }).click();
  await saved();
  await client.goto('/menu/ready');
  await expect(client.getByRole('button', { name: /للسلة$/ }).first()).toBeVisible();
});

for (const colorScheme of ['light', 'dark'] as const) {
  test(`the dashboard passes the accessibility check, ${colorScheme}`, async ({ browser }) => {
    test.setTimeout(90_000);
    const page = await as(browser, 'manager');
    await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
    const problems: string[] = [];
    for (const path of ['', '/sold-out', '/today', '/away', '/more', '/products', '/products/peas', '/products/new', '/categories', '/categories/ready', '/offers', '/offers/new', '/reviews', '/reviews/new', '/settings']) {
      await page.goto(`/admin${path}`);
      await expect(page.getByRole('heading', { level: 1 }), path).toBeVisible();
      await page.waitForTimeout(250);
      const { violations } = await new AxeBuilder({ page }).analyze();
      problems.push(...violations.map(({ id, nodes }) => `${path} ${id}: ${nodes[0].html} ${nodes[0].failureSummary}`));
    }
    expect(problems).toEqual([]);
  });
}

test('too many tries are stopped', async ({ page }) => {
  await page.goto('/admin');
  const answers: number[] = [];
  for (let i = 0; i < 6; i++) {
    const response = await page.request.post('/api/auth/sign-in/username', { data: { username: '01000000002', password: `guess ${i}` } });
    answers.push(response.status());
  }
  expect(answers.at(-1)).toBe(429);
});
