import { expect, test } from '@playwright/test';

test('first visit is Arabic and right to left', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('lang', 'ar');
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('صناعة الطعم... وصناعة اللحظة');
});

test('/en is English and left to right', async ({ page }) => {
  await page.goto('/en');
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.locator('html')).toHaveAttribute('dir', 'ltr');
});

test('the language button switches both ways', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: 'English' }).click();
  await expect(page).toHaveURL(/\/en$/);
  await expect(page.locator('html')).toHaveAttribute('dir', 'ltr');
  await page.getByRole('link', { name: 'العربية' }).click();
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
});

test('the light button switches to dark', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/');
  await page.getByRole('button', { name: 'غيّر الإضاءة' }).click();
  await expect(page.locator('html')).toHaveClass(/dark/);
});

test('dark mode survives a language switch', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/');
  await page.getByRole('button', { name: 'غيّر الإضاءة' }).click();
  await page.getByRole('link', { name: 'English' }).click();
  await expect(page).toHaveURL(/\/en$/);
  await expect(page.locator('html')).toHaveClass(/dark/);
});

test('the WhatsApp link goes to her number', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('navigation', { name: 'القائمة الرئيسية' })
    .getByRole('link', { name: 'واتساب' })).toHaveAttribute('href', 'https://wa.me/201210582937');
});

test('an unknown address says so', async ({ page }) => {
  await page.goto('/nothing-here');
  await expect(page.getByRole('heading', { name: 'الصفحة دي مش موجودة' })).toBeVisible();
});

test('home shows only categories that have products', async ({ page }) => {
  await page.goto('/');
  const main = page.getByRole('main');
  await expect(main.getByRole('link', { name: 'جاهز على التسوية', exact: true })).toBeVisible();
  await expect(main.getByRole('link', { name: 'شوكولاتة وهدايا', exact: true })).toBeVisible();
  await expect(main.getByRole('link', { name: 'أكل صحي', exact: true })).toHaveCount(0);
});

test('category to product, with the price and what it is for', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('main').getByRole('link', { name: 'جاهز على التسوية', exact: true }).click();
  await expect(page).toHaveURL(/\/menu\/ready$/);
  await page.getByRole('link', { name: /بسلة وجزر.*140 ج\.م.*كيلو صافي/ }).click();
  await expect(page).toHaveURL(/\/p\/peas-carrots$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('بسلة وجزر');
  await expect(page.getByRole('main')).toContainText('140 ج.م');
});

test('a product without a price says so', async ({ page }) => {
  await page.goto('/p/names-chocolate');
  await expect(page.getByRole('main')).toContainText('السعر على واتساب');
  await expect(page.getByRole('main')).not.toContainText('ج.م');
});

test('the chosen category chip is in view', async ({ page }) => {
  for (const path of ['/menu/chocolate', '/en/menu/chocolate']) {
    await page.goto(path);
    const name = path.startsWith('/en') ? 'Chocolate and gifts' : 'شوكولاتة وهدايا';
    await expect(page.getByRole('main').getByRole('link', { name })).toBeInViewport({ ratio: 0.95 }); // not 1: positions round by under a pixel
  }
});

test('search forgives spelling', async ({ page }) => {
  await page.goto('/menu');
  await page.getByRole('searchbox').fill('بسله');
  await expect(page.getByRole('link', { name: /بسلة/ })).toHaveCount(3);
  await page.getByRole('searchbox').fill('زززز');
  await expect(page.getByText('مفيش حاجة بالاسم ده')).toBeVisible();
});

test('a missing product says so', async ({ page }) => {
  await page.goto('/p/does-not-exist');
  await expect(page.getByRole('heading', { name: 'الصفحة دي مش موجودة' })).toBeVisible();
});

test('shared links carry a name and a picture', async ({ page }) => {
  const pages = [['/', 'صُنّاع السعادة', /share\.png$/], ['/p/bechamel', 'بشاميل', /share\.png$/], ['/p/peas', 'بسلة', /peas\.jpg$/]] as const;
  for (const [path, title, picture] of pages) {
    await page.goto(path);
    await expect(page.locator('meta[property="og:title"]')).toHaveAttribute('content', title);
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', picture);
  }
});

// Until she says yes to the public site. Remove it with the header in next.config.ts at launch.
test('search engines are asked not to list the site yet', async ({ request }) => {
  for (const path of ['/', '/en', '/p/peas', '/photos/peas.jpg', '/_next/image?url=%2Fphotos%2Fpeas.jpg&w=640&q=75']) {
    const response = await request.get(path);
    expect(response.status(), path).toBe(200);
    expect(response.headers()['x-robots-tag'], path).toBe('noindex');
  }
});

for (const path of ['/', '/menu', '/menu/ready', '/p/names-chocolate', '/about', '/en', '/deals/test-deal']) {
  test(`no sideways scroll on a phone: ${path}`, async ({ page }) => {
    await page.goto(path);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });
}

test('the top bar stays in view while scrolling', async ({ page }) => {
  await page.goto('/menu');
  await page.getByRole('main').getByRole('link').last().scrollIntoViewIfNeeded();
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(600);
  await expect(page.getByRole('banner').getByRole('link', { name: 'صُنّاع السعادة' })).toBeInViewport({ ratio: 0.95 });
});

test('the phone bar marks the page you are on', async ({ page }) => {
  const bar = page.getByRole('navigation', { name: 'القائمة الرئيسية' });
  await page.goto('/');
  await expect(bar.locator('[aria-current]')).toHaveText('الرئيسية');
  await bar.getByRole('link', { name: 'المنيو' }).click();
  await expect(page).toHaveURL(/\/menu$/);
  await expect(bar.locator('[aria-current]')).toHaveText('المنيو');
  await page.goto('/p/names-chocolate');
  await expect(bar.locator('[aria-current]')).toHaveText('المنيو');
});

test.describe('on a computer', () => {
  test.use({ viewport: { width: 1280, height: 800 } });

  test('the links are in the top bar, with the current page marked', async ({ page }) => {
    await page.goto('/');
    const nav = page.getByRole('banner').getByRole('navigation', { name: 'القائمة الرئيسية' });
    await expect(nav.getByRole('link')).toHaveText(['الرئيسية', 'المنيو', 'عن المطبخ']);
    await expect(nav.locator('[aria-current]')).toHaveText('الرئيسية');
    await nav.getByRole('link', { name: 'عن المطبخ' }).click();
    await expect(page).toHaveURL(/\/about$/);
    await expect(nav.locator('[aria-current]')).toHaveText('عن المطبخ');
    await expect(page.getByRole('banner').getByRole('link', { name: 'واتساب' }))
      .toHaveAttribute('href', 'https://wa.me/201210582937');
  });

  test('the top bar fits a small tablet in English', async ({ page }) => {
    await page.setViewportSize({ width: 768, height: 1024 });
    await page.goto('/en');
    const bar = page.getByRole('banner');
    await expect(bar.getByRole('link', { name: 'WhatsApp' })).toBeInViewport({ ratio: 0.95 });
    expect(await bar.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true);
    expect((await bar.boundingBox())!.height).toBeLessThanOrEqual(66);
  });
});
