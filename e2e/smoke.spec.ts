import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

function trackErrors(page: Page) {
  const errors: string[] = [];
  page.on('console', (message) => {
    if (message.type() !== 'error') return;
    const text = message.text();
    // Chrome logs the 404 response itself. That is the page, not a broken asset.
    if (text.includes('Failed to load resource') && text.includes('404')) return;
    errors.push(text);
  });
  page.on('pageerror', (error) => errors.push(error.message));
  return errors;
}

async function expectAccessible(page: Page) {
  const results = await new AxeBuilder({ page }).analyze();
  expect(results.violations, JSON.stringify(results.violations, null, 2)).toEqual([]);
}

test('home renders, the skip link works, and axe is clean', async ({ page }) => {
  const errors = trackErrors(page);
  await page.goto('/');
  await expect(page).toHaveTitle(/Mickson Bonsu Bossman/);
  await expect(
    page.getByRole('heading', { level: 1, name: 'Mickson Bonsu Bossman' }),
  ).toBeVisible();
  await expect(page.getByRole('link', { name: 'mbonsub9@outlook.com' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'github.com/mickson-ui' })).toBeVisible();
  await expect(page.getByRole('heading', { level: 3, name: 'boscofam-pos' })).toBeVisible();
  await expect(page.getByText('EXAMPLE DATA', { exact: false }).first()).toBeVisible();

  await page.keyboard.press('Tab');
  const skip = page.getByRole('link', { name: 'Skip to content' });
  await expect(skip).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('#content')).toBeFocused();

  await expectAccessible(page);
  expect(errors).toEqual([]);
});

test('primary nav routes that are not built yet use the 404 page', async ({ page }) => {
  const errors = trackErrors(page);
  for (const label of ['Work', 'Analysis', 'About', 'CV', 'Contact']) {
    await page.goto('/');
    await page
      .getByRole('navigation', { name: 'Primary' })
      .getByRole('link', { name: label, exact: true })
      .click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
      'This page is not on the site',
    );
    expect(errors, label).toEqual([]);
  }
});

test('unknown URLs render an accessible 404', async ({ page }) => {
  const errors = trackErrors(page);
  const response = await page.goto('/not-a-page');
  expect(response?.status()).toBe(404);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('This page is not on the site');
  await page.getByRole('link', { name: 'Back home' }).click();
  await expect(page).toHaveURL('/');
  await page.goto('/not-a-page');
  await expectAccessible(page);
  expect(errors).toEqual([]);
});

test('the menu opens on a phone and the page does not overflow', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  // Chrome exposes <summary> as a disclosure triangle, not a button.
  const menu = page.locator('summary');
  await expect(menu).toHaveAccessibleName('Menu');
  await menu.click();
  await expect(
    page
      .getByRole('navigation', { name: 'Primary' })
      .getByRole('link', { name: 'Work', exact: true }),
  ).toBeVisible();

  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto('/');
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(1);
});
