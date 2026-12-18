import { expect, test } from '@playwright/test';

test('a photo that cannot load becomes her stamp', async ({ page }) => {
  await page.route(/_next\/image.*peas-carrots/, (route) => route.abort());
  await page.goto('/p/peas-carrots');
  await expect(page.getByRole('main').getByText('الصورة جاية')).toBeVisible();
});

test('from the kitchen: up to four dishes from every category, with a way to see the rest', async ({ page }) => {
  await page.goto('/');
  const main = page.getByRole('main');
  for (const [name, count] of [['أكل بيتي', 4], ['جاهز على التسوية', 4], ['محاشي', 4], ['شوكولاتة وهدايا', 2]] as const) {
    const group = main.locator('div', { has: page.getByRole('heading', { level: 3, name, exact: true }) }).last().locator('..');
    await expect(group.locator('a[href*="/p/"]'), name).toHaveCount(count);
  }
  await main.getByRole('link', { name: 'شوف الكل: محاشي' }).click();
  await expect(page).toHaveURL(/\/menu\/mahashi$/);
});
