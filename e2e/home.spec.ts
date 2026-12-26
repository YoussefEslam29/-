import { expect, test, type Page } from '@playwright/test';

test('a photo that cannot load becomes her stamp', async ({ page }) => {
  await page.route(/_next\/image.*peas-carrots/, (route) => route.abort());
  await page.goto('/p/peas-carrots');
  await expect(page.getByRole('main').getByText('الصورة جاية')).toBeVisible();
});

test('from the kitchen: up to four dishes from every category, with a way to see the rest', async ({ page }) => {
  await page.goto('/');
  const main = page.getByRole('main');
  for (const [name, count] of [['أكل بيتي', 4], ['جاهز على التسوية', 4], ['محاشي', 4], ['شوكولاتة وهدايا', 3], ['حلويات', 2]] as const) {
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

const searchBox = (page: Page) => page.getByRole('main').getByRole('searchbox');

test.describe('search', () => {
  test('moves to the top, finds a dish, and the back button closes it', async ({ page }) => {
    await page.goto('/');
    await searchBox(page).click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await expect.poll(async () => (await searchBox(page).boundingBox())!.y).toBeLessThan(40);
    await expect(searchBox(page)).toBeFocused();

    await searchBox(page).fill('بشاميل');
    const result = page.getByRole('dialog').getByRole('link', { name: /بشاميل/ });
    await expect(result).toHaveCount(1);

    await page.goBack();
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await expect(page).toHaveURL(/\/$/);
  });

  test('covers the whole screen, the two bars and the deals included', async ({ page }) => {
    await page.goto('/');
    // Slowed down, so the tap lands while the bar is still rising. That once left the search half open.
    await page.addStyleTag({ content: '.rise { animation-duration: 20s !important; }' });
    await searchBox(page).click({ force: true });
    await searchBox(page).fill('بيتزا');
    await expect(page.getByRole('dialog').locator('a[href*="/p/"]')).toHaveCount(4);
    const uncovered = await page.evaluate(() => {
      const panel = document.querySelector('[role="dialog"]')!;
      const points = [];
      for (let y = 5; y < window.innerHeight; y += 20) {
        for (let x = 5; x < window.innerWidth; x += 40) {
          if (!panel.contains(document.elementFromPoint(x, y))) points.push([x, y]);
        }
      }
      return points;
    });
    expect(uncovered).toEqual([]);
  });

  test('keeps the results after opening a dish and coming back', async ({ page }) => {
    await page.goto('/');
    await searchBox(page).click();
    await searchBox(page).fill('ملوخية');
    await page.getByRole('dialog').getByRole('link', { name: /ملوخية متفرزة/ }).click();
    await expect(page).toHaveURL(/\/p\/molokhia$/);
    await page.goBack();
    await expect(searchBox(page)).toHaveValue('ملوخية');
    await expect(page.getByRole('dialog').getByRole('link', { name: /ملوخية/ })).toHaveCount(2);
    await page.getByRole('button', { name: 'اقفل البحث' }).click();
    await expect(page.getByRole('dialog')).toHaveCount(0);
  });

  test('offers the nearest dish for a spelling slip, and ideas for something she does not make', async ({ page }) => {
    await page.goto('/');
    await searchBox(page).click();
    await searchBox(page).fill('بشامل');
    await expect(page.getByText('قصدك بشاميل؟')).toBeVisible();
    await searchBox(page).fill('بيتزا');
    const panel = page.getByRole('dialog');
    await expect(panel.getByText('مالقيناش «بيتزا»، بس ممكن يعجبك:')).toBeVisible();
    await expect(panel.locator('a[href*="/p/"]')).toHaveCount(4);
    const ask = await panel.getByRole('link', { name: 'اسأل المطبخ على واتساب' }).getAttribute('href');
    expect(decodeURIComponent(ask!)).toContain('عندكم بيتزا؟');
  });

  test('suggests words before anything is typed, and Esc closes it', async ({ page }) => {
    await page.goto('/');
    await searchBox(page).click();
    const panel = page.getByRole('dialog');
    await expect(panel.getByRole('listitem')).toHaveCount(6);
    await panel.getByRole('listitem').first().getByRole('button').click();
    await expect(panel.locator('a[href*="/p/"]').first()).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(searchBox(page)).toBeFocused();
    await expect(panel).toHaveCount(0);
  });

  test('the back button empties the box, so the next open starts fresh', async ({ page }) => {
    await page.goto('/');
    await searchBox(page).click();
    await searchBox(page).fill('ملوخية');
    await expect(page.getByRole('dialog').locator('a[href*="/p/"]').first()).toBeVisible();
    await page.goBack();
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await expect(searchBox(page)).toHaveValue('');
    await searchBox(page).click();
    const panel = page.getByRole('dialog');
    await expect(panel.getByRole('listitem')).toHaveCount(6);
    await expect(panel.locator('a[href*="/p/"]')).toHaveCount(0);
  });

  test('typing into the closed box opens the search with that text', async ({ page }) => {
    await page.goto('/');
    await searchBox(page).focus();
    await page.keyboard.type('رز');
    await expect(page.getByRole('dialog')).toBeVisible();
    await expect(searchBox(page)).toHaveValue('رز');
  });

  test('the Tab key passes over it without opening it', async ({ page }) => {
    await page.goto('/');
    await searchBox(page).focus();
    await page.keyboard.press('Tab');
    await expect(page.getByRole('dialog')).toHaveCount(0);
  });
});

test.describe('deals', () => {
  test('a deal shows what is in it, until when, and how to order', async ({ page }) => {
    await page.goto('/deals/test-deal');
    const main = page.getByRole('main');
    await expect(main).toContainText('3 أكياس، الكيس نص كيلو');
    await expect(main).toContainText('100 ج.م');
    await expect(main).toContainText('لحد الخميس 31/12');
    const order = await main.getByRole('link', { name: 'اطلب العرض' }).getAttribute('href');
    expect(decodeURIComponent(order!)).toContain('عرض التجربة');
  });

  test('a finished deal says so and cannot be ordered', async ({ page }) => {
    await page.goto('/deals/old-deal');
    await expect(page.getByText('العرض ده خلص')).toBeVisible();
    await expect(page.getByRole('link', { name: 'اطلب العرض' })).toHaveCount(0);
    await page.goto('/');
    await expect(page.getByText('عرض قديم')).toHaveCount(0);
  });
});

const slider = (page: Page, name = 'عروض سخنة') => page.getByRole('region', { name });
const middle = (page: Page) => page.getByRole('region').locator('li:has([aria-current="true"])');
const centreX = async (page: Page, text: string) => {
  const box = (await page.getByRole('region').locator('li', { hasText: text }).boundingBox())!;
  return box.x + box.width / 2;
};

test.describe('slider', () => {
  for (const [path, name, side] of [['/', 'عروض سخنة', 1], ['/en', 'Hot deals', -1]] as const) {
    test(`moves by itself, to the ${side === 1 ? 'right in Arabic' : 'left in English'}`, async ({ page }) => {
      await page.goto(path);
      const deal = path === '/' ? 'عرض التجربة' : 'Test deal';
      await expect(slider(page, name)).toBeVisible();
      await expect(middle(page)).toContainText(deal);
      const start = await centreX(page, deal);
      await expect(middle(page)).not.toContainText(deal, { timeout: 7000 });
      await expect.poll(async () => side * ((await centreX(page, deal)) - start)).toBeGreaterThan(100);
    });
  }

  test('has no pause button, and stops under the mouse', async ({ page }) => {
    await page.goto('/');
    await expect(middle(page)).toContainText('عرض التجربة');
    await expect(slider(page).getByRole('button')).toHaveCount(0);
    await middle(page).hover();
    await page.waitForTimeout(5500);
    await expect(middle(page)).toContainText('عرض التجربة');
  });

  test('stays still for people who turn movement off', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    await page.waitForTimeout(5500);
    await expect(middle(page)).toContainText('عرض التجربة');
  });

  test('follows a swipe, and a tap on the middle photo opens it', async ({ page }) => {
    await page.goto('/');
    const next = await slider(page).locator('li').nth(1).locator('.font-heading').innerText();
    const box = (await middle(page).boundingBox())!;
    const y = box.y + box.height / 3;
    await page.mouse.move(box.x + 60, y);
    await page.mouse.down();
    await page.mouse.move(box.x + 180, y, { steps: 5 });
    await page.mouse.up();
    await expect(page).toHaveURL(/\/$/);
    await expect(middle(page).locator('.font-heading')).toHaveText(next);

    const name = await middle(page).locator('.font-heading').innerText();
    await page.waitForTimeout(800);
    await middle(page).getByRole('link').click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(name);
  });

  for (const [path, regionName, side] of [['/', 'عروض سخنة', 1], ['/en', 'Hot deals', -1]] as const) {
    test(`a finger brings the next photo, and Enter still opens it (${path})`, async ({ page }) => {
      // Still, so that only the finger moves the row.
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.goto(path);
      const next = await slider(page, regionName).locator('li').nth(1).locator('.font-heading').innerText();
      const box = (await middle(page).boundingBox())!;
      const x = box.x + box.width / 2;
      const y = box.y + box.height / 3;

      const cdp = await page.context().newCDPSession(page);
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
      for (const distance of [20, 50, 80, 110]) {
        await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x + side * distance, y }] });
      }
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
      await expect(middle(page).locator('.font-heading')).toHaveText(next);

      // A key press right after a swipe is held back for a short time, so wait it out first.
      await page.waitForTimeout(400);
      await middle(page).getByRole('link').press('Enter');
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(next);
    });
  }
});

test('name, dishes and deal show before the scripts arrive', async ({ page }) => {
  await page.route(/_next\/static\/.*\.js/, (route) => route.abort());
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await expect(searchBox(page)).toBeVisible();
  await expect(middle(page)).toContainText('عرض التجربة');
  const dish = page.getByRole('main').locator('li a[href*="/p/"]').last();
  await dish.scrollIntoViewIfNeeded();
  expect(await dish.evaluate((el) => getComputedStyle(el.parentElement!).opacity)).toBe('1');
});

for (const path of ['/', '/en']) {
  test(`a dish photo grows into the dish page: ${path}`, async ({ page }) => {
    // Stops the movement halfway, so there is time to look at it.
    await page.addInitScript(() => {
      const start = Document.prototype.startViewTransition;
      Document.prototype.startViewTransition = function (update) {
        const transition = start.call(this, update);
        transition.ready.then(() => {
          const moves = document.getAnimations().filter(({ effect }) => (effect as KeyframeEffect).pseudoElement?.includes('dish-'));
          for (const move of moves) {
            move.pause();
            move.currentTime = 120;
          }
          document.documentElement.dataset.halfway = String(moves.length > 0);
        });
        return transition;
      };
    });
    await page.goto(path);
    const card = page.getByRole('main').locator('ul.grid-cols-2 a[href*="/p/"]:has(img)').first();
    const fetched = page.waitForResponse((response) => response.url().includes('/p/') && response.url().includes('_rsc'));
    await card.scrollIntoViewIfNeeded();
    await fetched;
    await page.waitForTimeout(800);
    await card.click();
    await expect(page.locator('html')).toHaveAttribute('data-halfway', 'true');
    // An empty area makes a picture file of about 1 KB. A photo makes a far bigger one.
    const picture = await page.screenshot({ clip: { x: 60, y: 140, width: 200, height: 100 } });
    expect(picture.length).toBeGreaterThan(20_000);
  });
}

test('the group invite is the last thing on the page', async ({ page }) => {
  await page.goto('/');
  const links = page.getByRole('contentinfo').getByRole('link');
  await expect(links.last()).toHaveText('ادخل الجروب');
  await expect(links.last()).toHaveAttribute('href', /^https:\/\/chat\.whatsapp\.com\//);
});

test('the most ordered dish is marked in the slider and comes first in its category', async ({ page }) => {
  await page.goto('/');
  const slides = page.getByRole('region').locator('li:not([aria-hidden])');
  await expect(slides.filter({ hasText: 'الأكتر طلباً' })).toHaveCount(1);
  await expect(slides.filter({ hasText: 'الأكتر طلباً' })).toContainText('فلفل');
  const ready = page.getByRole('link', { name: 'شوف الكل: جاهز على التسوية' }).locator('xpath=../..');
  await expect(ready.getByRole('listitem').first()).toContainText('فلفل');
});

test('nothing is said about today or about reviews while there are none', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'من المطبخ' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'أكل النهارده' })).toHaveCount(0);
  await expect(page.getByRole('heading', { name: 'قالوا عن أكلنا' })).toHaveCount(0);
});
