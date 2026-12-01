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

test('the analysis desk labels its charts and stays accessible', async ({ page }) => {
  const errors = trackErrors(page);
  await page.goto('/analysis');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'Data, then the question it answers',
  );
  await expect(page.getByText('EXAMPLE DATA', { exact: false }).first()).toBeVisible();
  await expect(page.getByText('SAMPLE DATA', { exact: false }).first()).toBeVisible();
  await expect(
    page.locator('figcaption').filter({ hasText: 'Not a published match report' }).first(),
  ).toBeVisible();
  await expect(page.getByRole('img', { name: /shot map/i })).toBeVisible();
  await expect(page.getByRole('img', { name: /pass network/i })).toBeVisible();
  await expect(page.getByRole('img', { name: /daily sales/i })).toBeVisible();

  const results = await new AxeBuilder({ page }).analyze();
  expect(results.violations, JSON.stringify(results.violations, null, 2)).toEqual([]);
  expect(errors).toEqual([]);
});

test('home opens the analysis desk', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: 'Open the analysis desk' }).first().click();
  await expect(page).toHaveURL(/\/analysis\/?$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'Data, then the question it answers',
  );
});

test('the analysis page does not overflow on a narrow screen', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto('/analysis');
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(1);
});
