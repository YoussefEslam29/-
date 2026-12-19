import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const pages = ['/', '/menu', '/menu/ready', '/p/bechamel', '/p/peas', '/p/roqaq', '/deals/test-deal', '/deals/old-deal', '/occasions', '/about', '/cart', '/admin', '/en', '/en/p/peas', '/no-such-page'];
const line = { productId: 'peas', variantId: 'kilo', quantity: 2, pricePiastres: 100, name: { ar: 'بسلة' }, label: { ar: 'كيلو' } };

// The made-up Cloudinary account is never asked over the internet.
test.beforeEach(({ page }) => page.route('https://res.cloudinary.com/**', (route) => route.abort()));

for (const colorScheme of ['light', 'dark'] as const) {
  test.describe(`accessibility, ${colorScheme}`, () => {
    test.use({ colorScheme, contextOptions: { reducedMotion: 'reduce' } });

    for (const path of pages) {
      test(path, async ({ page }) => {
        // With a dish in it, so the whole order form is checked. Its old price shows the "price changed" line too.
        await page.addInitScript((saved) => localStorage.setItem('sonaa-cart', saved), JSON.stringify([line]));
        await page.goto(path);
        if (path === '/cart') await expect(page.getByRole('link', { name: 'ابعت الطلب على واتساب' })).toBeVisible();
        await page.waitForTimeout(600); // the splash and the first fade are over
        const { violations } = await new AxeBuilder({ page }).analyze();
        expect(violations.map(({ id, nodes }) => `${id}: ${nodes.map(({ target, failureSummary }) => `${target} ${failureSummary}`).join(' | ')}`)).toEqual([]);
      });
    }

    test('the open search and the size sheet', async ({ page }) => {
      await page.goto('/?search');
      await page.getByRole('searchbox').fill('بسلة');
      await expect(page.getByRole('dialog').getByRole('listitem').first()).toBeVisible();
      expect((await new AxeBuilder({ page }).analyze()).violations.map(({ id, nodes }) => `${id}: ${nodes[0].html}`)).toEqual([]);

      await page.goto('/menu/home');
      await page.getByRole('button', { name: 'ضيف بشاميل للسلة' }).click();
      await expect(page.getByRole('dialog', { name: 'بشاميل' })).toBeVisible();
      await page.waitForTimeout(400);
      expect((await new AxeBuilder({ page }).analyze()).violations.map(({ id, nodes }) => `${id}: ${nodes[0].html}`)).toEqual([]);
    });
  });
}

test('the safety headers are on, and they block nothing the site needs', async ({ page }) => {
  const blocked: string[] = [];
  page.on('console', (message) => { if (/Content Security Policy/i.test(message.text())) blocked.push(message.text()); });
  for (const path of ['/', '/p/peas', '/p/roqaq', '/cart', '/admin']) {
    const response = await page.goto(path);
    const headers = response!.headers();
    expect(headers['content-security-policy'], path).toContain("frame-ancestors 'none'");
    expect(headers['content-security-policy'], path).not.toContain('unsafe-eval');
    expect(headers['x-content-type-options'], path).toBe('nosniff');
    await page.waitForTimeout(300);
  }
  expect(blocked).toEqual([]);
});

test('search engines get a map of every page in both languages, and not the dashboard', async ({ request }) => {
  const robots = await (await request.get('/robots.txt')).text();
  expect(robots).toContain('Disallow: /admin');
  expect(robots).toMatch(/Sitemap: http.*\/sitemap\.xml/);
  const map = await (await request.get('/sitemap.xml')).text();
  for (const path of ['/menu/ready', '/p/peas', '/en/p/peas', '/occasions', '/deals/test-deal']) expect(map, path).toContain(`${path}</loc>`);
  expect(map).not.toContain('old-deal');
  expect(map).not.toContain('admin');
});

test('a dish video loads only its cover until it is tapped', async ({ page }) => {
  const asked: string[] = [];
  await page.route('https://res.cloudinary.com/**', (route) => { asked.push(route.request().url()); return route.abort(); });
  await page.goto('/p/roqaq');
  const video = page.getByLabel('فيديو رقاق');
  await video.scrollIntoViewIfNeeded();
  await expect(video).toHaveAttribute('poster', /roqaq\.jpg$/);
  await page.waitForTimeout(500);
  expect(asked.filter((url) => url.endsWith('.mp4'))).toEqual([]);
  await page.goto('/p/peas');
  await expect(page.locator('video')).toHaveCount(0);
});

for (const path of ['/', '/menu/ready', '/p/peas', '/cart', '/occasions']) {
  test(`nothing jumps while the page loads: ${path}`, async ({ page }) => {
    await page.addInitScript(() => {
      const moved = window as unknown as { moved: number };
      moved.moved = 0;
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries() as (PerformanceEntry & { value: number; hadRecentInput: boolean })[]) if (!entry.hadRecentInput) moved.moved += entry.value;
      }).observe({ type: 'layout-shift', buffered: true });
    });
    // On a fast computer everything arrives together and nothing can jump.
    const phone = await page.context().newCDPSession(page);
    await phone.send('Network.enable');
    await phone.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: 200_000, uploadThroughput: 90_000 });
    await phone.send('Emulation.setCPUThrottlingRate', { rate: 4 });
    await page.goto(path);
    await page.waitForTimeout(2500);
    expect(await page.evaluate(() => (window as unknown as { moved: number }).moved)).toBeLessThan(0.1);
  });
}
