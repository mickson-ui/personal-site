import { readFileSync, readdirSync } from 'node:fs';
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const projects = readdirSync('src/content/projects')
  .filter((name) => name.endsWith('.md'))
  .filter(
    (name) => !/^draft:\s*true\s*$/m.test(readFileSync(`src/content/projects/${name}`, 'utf8')),
  )
  .map((name) => `/work/${name.replace(/\.md$/, '')}`)
  .sort();

const studies = readdirSync('src/content/analysis')
  .filter((name) => name.endsWith('.md'))
  .filter(
    (name) => !/^draft:\s*true\s*$/m.test(readFileSync(`src/content/analysis/${name}`, 'utf8')),
  )
  .map((name) => `/analysis/${name.replace(/\.md$/, '')}`)
  .sort();

const routes = [
  '/',
  '/work',
  ...projects,
  '/analysis',
  ...studies,
  '/about',
  '/cv',
  '/contact',
  '/contact/thanks',
];

async function expectAccessible(page: Page) {
  const results = await new AxeBuilder({ page }).analyze();
  expect(results.violations, JSON.stringify(results.violations, null, 2)).toEqual([]);
}

for (const route of routes) {
  test(`${route} has no axe violations`, async ({ page }) => {
    const response = await page.goto(route);
    expect(response?.ok()).toBeTruthy();
    await expect(page.locator('main#content')).toBeVisible();
    await expect(page.locator('header')).toBeVisible();
    await expect(page.locator('footer')).toBeVisible();
    await expect(page.getByRole('link', { name: 'Skip to content' })).toHaveCount(1);
    const headings = await page
      .locator('h1, h2, h3, h4, h5, h6')
      .evaluateAll((nodes) => nodes.map((node) => Number(node.tagName.slice(1))));
    expect(headings[0]).toBe(1);
    for (let index = 1; index < headings.length; index += 1) {
      expect(headings[index]! - headings[index - 1]!).toBeLessThanOrEqual(1);
    }
    await expectAccessible(page);
  });
}

test('reduced motion turns off smooth scrolling', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const behavior = await page.evaluate(
    () => getComputedStyle(document.documentElement).scrollBehavior,
  );
  expect(behavior).toBe('auto');
  await expect(page.locator('html')).not.toHaveClass(/intro-run/);
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
});
