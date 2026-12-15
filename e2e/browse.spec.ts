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
  await expect(main.getByRole('link', { name: 'جاهز على التسوية' })).toBeVisible();
  await expect(main.getByRole('link', { name: 'شوكولاتة وهدايا' })).toBeVisible();
  await expect(main.getByRole('link', { name: 'حلويات', exact: true })).toHaveCount(0);
});

test('category to product, with no invented price', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('main').getByRole('link', { name: 'جاهز على التسوية' }).click();
  await expect(page).toHaveURL(/\/menu\/ready$/);
  await page.getByRole('link', { name: /بسلة وجزر/ }).click();
  await expect(page).toHaveURL(/\/p\/peas-carrots$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('بسلة وجزر');
  await expect(page.getByRole('main')).toContainText('السعر على واتساب');
});

test('search forgives spelling', async ({ page }) => {
  await page.goto('/menu');
  await page.getByRole('searchbox').fill('بسله');
  await expect(page.getByRole('link', { name: /بسلة/ })).toHaveCount(2);
  await page.getByRole('searchbox').fill('زززز');
  await expect(page.getByText('مفيش حاجة بالاسم ده')).toBeVisible();
});

test('a missing product says so', async ({ page }) => {
  await page.goto('/p/does-not-exist');
  await expect(page.getByRole('heading', { name: 'الصفحة دي مش موجودة' })).toBeVisible();
});

test('shared links carry a name and a picture', async ({ page }) => {
  for (const [path, title] of [['/', 'صُنّاع السعادة'], ['/p/peas', 'بسلة']]) {
    await page.goto(path);
    await expect(page.locator('meta[property="og:title"]')).toHaveAttribute('content', title);
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', /share\.png$/);
  }
});

for (const path of ['/', '/menu', '/menu/ready', '/p/names-chocolate', '/about', '/en']) {
  test(`no sideways scroll on a phone: ${path}`, async ({ page }) => {
    await page.goto(path);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });
}
