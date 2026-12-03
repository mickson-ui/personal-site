import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

function trackErrors(page: Page) {
  const errors: string[] = [];
  page.on('console', (message) => {
    if (message.type() !== 'error') return;
    const text = message.text();
    if (text.includes('Failed to load resource') && text.includes('404')) return;
    errors.push(text);
  });
  page.on('pageerror', (error) => errors.push(error.message));
  return errors;
}

test('contact without a key shows email and GitHub, not a form', async ({ page }) => {
  const errors = trackErrors(page);
  await page.goto('/contact');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Write a note');
  await expect(page.getByText('Email is the quickest way to reach me.')).toBeVisible();
  const main = page.locator('main');
  await expect(main.getByRole('link', { name: 'mbonsub9@outlook.com' })).toBeVisible();
  await expect(main.getByRole('link', { name: 'github.com/mickson-ui' })).toBeVisible();
  await expect(page.locator('#contact-form')).toHaveCount(0);
  const results = await new AxeBuilder({ page }).analyze();
  expect(results.violations, JSON.stringify(results.violations, null, 2)).toEqual([]);
  expect(errors).toEqual([]);
});
