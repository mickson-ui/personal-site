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

async function expectAccessible(page: Page) {
  const results = await new AxeBuilder({ page }).analyze();
  expect(results.violations, JSON.stringify(results.violations, null, 2)).toEqual([]);
}

test('about introduces Mickson in the first person', async ({ page }) => {
  const errors = trackErrors(page);
  await page.goto('/about');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'A designer who codes, and who works with data',
  );
  await expect(page.getByText('Ing. Mickson Bonsu Bossman').first()).toBeVisible();
  await expect(page.getByText('Portrait · to come')).toHaveCount(0);
  await expect(page.getByText('Ghana Library Authority').first()).toBeVisible();
  await expect(page.getByRole('link', { name: 'Read the CV' })).toHaveAttribute('href', '/cv');
  const text = await page.locator('main').innerText();
  expect(text).not.toMatch(/\b(he|she|they|him|her|his|them|their)\b/i);
  await expectAccessible(page);
  expect(errors).toEqual([]);
});

test('the CV lists experience, education, and a case study link', async ({ page }) => {
  const errors = trackErrors(page);
  await page.goto('/cv');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Mickson Bonsu Bossman');
  await expect(page.getByRole('heading', { name: 'Experience' })).toBeVisible();
  await expect(
    page.getByRole('heading', { name: 'Freelance UX/UI designer — OonPay' }),
  ).toBeVisible();
  await expect(
    page.getByRole('heading', { name: 'Freelance UX/UI designer — SocietAct' }),
  ).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Education' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Skills' })).toBeVisible();
  await expect(page.getByText('Pentecost University')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Print / Save as PDF' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'BoscoFam POS' })).toHaveAttribute(
    'href',
    'https://miksik.vercel.app/work/boscofam-pos',
  );
  const text = await page.locator('main').innerText();
  expect(text).not.toMatch(/\b(he|she|they|him|her|his|them|their)\b/i);
  await expectAccessible(page);
  expect(errors).toEqual([]);
});

test('print styles hide the navigation', async ({ page }) => {
  await page.goto('/cv');
  await page.emulateMedia({ media: 'print' });
  await expect(page.locator('header')).toBeHidden();
  await expect(page.locator('footer')).toBeHidden();
  await expect(page.getByRole('heading', { name: 'Experience' })).toBeVisible();
});
