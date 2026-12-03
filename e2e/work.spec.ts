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

test('the work index filters without JavaScript and stays accessible', async ({ page }) => {
  const errors = trackErrors(page);
  await page.goto('/work');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Selected and archived work');
  await expect(page.getByRole('link', { name: 'boscofam-pos' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'OonPay' })).toBeVisible();

  await page.getByRole('radio', { name: 'Design' }).check();
  await expect(page.getByRole('link', { name: 'ReadToSkill' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'boscofam-pos' })).toBeHidden();
  await expect(page.getByRole('link', { name: 'OonPay' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'SocietAct' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Library KPI dashboards' })).toBeVisible();

  await page.getByRole('radio', { name: 'Build' }).check();
  await expect(page.getByRole('link', { name: 'boscofam-pos' })).toBeVisible();
  await expect(
    page.getByRole('link', { name: 'Ghana Library e-commerce bookstore' }),
  ).toBeVisible();
  await expect(page.getByRole('link', { name: 'ReadToSkill' })).toBeHidden();

  await page.getByRole('radio', { name: 'All' }).check();
  await expect(page.getByRole('link', { name: 'OonPay' })).toBeVisible();

  await expectAccessible(page);
  expect(errors).toEqual([]);
});

test('the boscofam-pos case study renders and links to the next project', async ({ page }) => {
  const errors = trackErrors(page);
  await page.goto('/work/boscofam-pos');
  await expect(page.getByRole('heading', { level: 1, name: 'boscofam-pos' })).toBeVisible();
  await expect(page.getByRole('heading', { level: 2, name: 'The problem' })).toBeVisible();
  await expect(page.getByRole('img', { name: /sale screen/i })).toBeVisible();
  await expect(page.getByRole('link', { name: /Next/ })).toHaveAttribute(
    'href',
    '/work/readtoskill',
  );
  await expectAccessible(page);
  expect(errors).toEqual([]);
});

test('a home project title opens its case study', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: 'boscofam-pos' }).click();
  await expect(page).toHaveURL('/work/boscofam-pos');
});
