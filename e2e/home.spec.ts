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

test('the picture box has no empty places, however many categories there are', async ({ page }) => {
  for (const width of [375, 1280]) {
    for (let count = 2; count <= 7; count++) {
      await page.setViewportSize({ width, height: 800 });
      await page.goto('/');
      // Wait for React to take over the server-rendered list, or the edits below are thrown away.
      await page.waitForFunction(() => {
        const heading = [...document.querySelectorAll('h2')].find((h) => h.textContent === 'بتدور على إيه؟');
        const list = heading?.closest('section')?.querySelector('ul');
        return !!list && Object.keys(list).some((key) => key.startsWith('__reactFiber'));
      });
      const gap = await page.evaluate((count) => {
        const heading = [...document.querySelectorAll('h2')].find((h) => h.textContent === 'بتدور على إيه؟')!;
        const list = heading.closest('section')!.querySelector('ul')!;
        const items = [...list.children] as HTMLElement[];
        if (items.length > count) items.slice(count).forEach((item) => item.remove());
        while (list.children.length < count) list.appendChild(items[0].cloneNode(true));
        const last = list.lastElementChild as HTMLElement;
        // Arabic reads right to left, so a full list ends on the left, at the inner edge of the box.
        return last.getBoundingClientRect().left - (list.getBoundingClientRect().left + list.clientLeft);
      }, count);
      expect(Math.abs(gap), `${width}px, ${count} categories`).toBeLessThanOrEqual(2);
    }
  }
});
