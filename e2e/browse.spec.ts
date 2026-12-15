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
