import { expect, test } from '@playwright/test';

test('a photo that cannot load becomes her stamp', async ({ page }) => {
  await page.route(/_next\/image.*peas-carrots/, (route) => route.abort());
  await page.goto('/p/peas-carrots');
  await expect(page.getByRole('main').getByText('الصورة جاية')).toBeVisible();
});
