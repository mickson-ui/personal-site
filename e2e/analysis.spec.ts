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

const hiddenTitles = [
  'Shots, passing and an xG timeline',
  'Shop sales – a week at the till',
  'Exploring open match data in Python',
  'Overdrive and public library KPI dashboards',
];

test('the analysis index lists the two published studies', async ({ page }) => {
  const errors = trackErrors(page);
  await page.goto('/analysis');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'Data, then the question it answers',
  );
  await expect(page.locator('.analysis-intro')).toHaveText(
    'Two football studies, each built on a named, published data source. One asks which Czech First League teams have earned more or fewer points than their chances were worth in 2026/27. The other asks whether home advantage in Europe’s top five leagues is shrinking this season compared with the last ten.',
  );
  const meta = await page.locator('meta[name="description"]').getAttribute('content');
  expect(meta?.length ?? 999).toBeLessThan(160);
  await expect(page.getByText('Studies [2]')).toBeVisible();
  await expect(page.locator('.nav-desktop .nav-count').nth(1)).toHaveText(' [2]');
  await expect(page.locator('.nav-pill')).toContainText('Analysis [2]');
  await expect(
    page.getByRole('heading', { name: /Czech First League xG over\/under-performance/ }),
  ).toBeVisible();
  await expect(page.getByRole('heading', { name: /Is home advantage shrinking/ })).toBeVisible();
  await expect(page.getByText('+14.17').first()).toBeVisible();
  await expect(page.getByText('~13th', { exact: true })).toBeVisible();
  await expect(page.getByText('−2.71').first()).toBeVisible();
  await expect(page.getByText('0.390').first()).toBeVisible();
  await expect(page.getByText('Home win rate, 2016–19 vs 2021–26 (46.24% → 43.53%)')).toBeVisible();
  await expect(page.locator('.analysis-card').first().getByText('matplotlib')).toBeVisible();
  await expect(page.locator('.analysis-card').nth(1).getByText('DuckDB')).toBeVisible();
  await expect(page.getByText('Dec 2026').first()).toBeVisible();
  await expect(page.locator('.analysis-card').first().getByRole('link')).toHaveCount(1);
  await expect(page.locator('main img')).toHaveCount(0);
  await expect(page.locator('.analysis-card svg[role="img"]')).toHaveCount(4);
  await expect(page.getByText('EXAMPLE DATA')).toHaveCount(0);
  await expect(page.getByText('SAMPLE DATA')).toHaveCount(0);
  for (const title of hiddenTitles) {
    await expect(page.getByText(title)).toHaveCount(0);
  }

  const results = await new AxeBuilder({ page }).analyze();
  expect(results.violations, JSON.stringify(results.violations, null, 2)).toEqual([]);
  expect(errors).toEqual([]);
});

test('the xG study comes first and opens its case study', async ({ page }) => {
  await page.goto('/analysis');
  const cards = page.locator('.analysis-card h2');
  await expect(cards).toHaveCount(2);
  await expect(cards.first()).toContainText('Czech First League');
  const chart = page.locator('.analysis-card').first().locator('svg.analysis-svg-desktop');
  const box = await chart.boundingBox();
  if (!box) throw new Error('Missing desktop chart');
  await page.mouse.click(box.x + box.width / 2, box.y + 80);
  await expect(page).toHaveURL(/\/analysis\/czech-league-xg$/);
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Czech First League');
  await expect(page.getByText('16.83 expected points')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'How I did it' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Caveats' })).toBeVisible();
  await expect(page.getByText('361 goals vs 381.57 xG')).toBeVisible();
  await expect(page.getByRole('link', { name: 'Code folder on GitHub' })).toHaveAttribute(
    'href',
    'https://github.com/mickson-ui/football-analysis/tree/main/czech-league-xg',
  );
  await expect(
    page.getByRole('link', { name: 'xgEdge Czech First League table' }).first(),
  ).toHaveAttribute('href', 'https://xg-edge.com/czech-first-league/table');

  const charts = page.locator('.chart-figure');
  await expect(charts).toHaveCount(4);
  await expect(charts.first()).toHaveClass(/chart-hero/);
  await expect(page.getByRole('img', { name: /points minus expected points/i })).toBeVisible();
  const captions = page.locator('.chart-figure figcaption');
  await expect(captions).toHaveCount(4);
  for (const caption of await captions.allTextContents()) {
    expect(caption).toContain('Source: xgEdge');
  }

  const nextCard = page.locator('.next-study-card');
  await expect(page.locator('#caveats img')).toHaveCount(0);
  await expect(nextCard).toHaveAttribute('href', '/analysis/home-advantage');
  await expect(nextCard).toContainText('Is home advantage shrinking?');
  const thumb = await nextCard.locator('img').boundingBox();
  expect(thumb?.width ?? 999).toBeLessThan(120);
  expect(thumb?.height ?? 999).toBeLessThan(120);
});

test('the home-advantage study credits football-data.co.uk', async ({ page }) => {
  await page.goto('/analysis/home-advantage');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('home advantage');
  await expect(page.getByText('44.90% home wins')).toBeVisible();
  await expect(page.getByRole('link', { name: 'Code folder on GitHub' })).toHaveAttribute(
    'href',
    'https://github.com/mickson-ui/football-analysis/tree/main/home-advantage',
  );
  await expect(page.locator('.chart-figure')).toHaveCount(3);
  const captions = await page.locator('.chart-figure figcaption').allTextContents();
  expect(captions.length).toBe(3);
  for (const caption of captions) {
    expect(caption).toContain('Source: football-data.co.uk');
  }
});

test('draft analysis notes are not routed', async ({ page }) => {
  const response = await page.goto('/analysis/shots-and-passes');
  expect(response?.status()).toBe(404);
});

test('home teasers follow the published studies', async ({ page }) => {
  await page.goto('/');
  const tease = page.locator('.study-tease');
  await expect(tease.getByRole('heading')).toHaveCount(2);
  await expect(tease.getByRole('heading').first()).toContainText('Czech First League');
  await expect(tease.getByText('Shop sales')).toHaveCount(0);
  await tease.getByRole('link', { name: /Czech First League/ }).click();
  await expect(page).toHaveURL(/\/analysis\/czech-league-xg$/);
});

test('home opens the analysis desk', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: 'Open the analysis desk' }).first().click();
  await expect(page).toHaveURL(/\/analysis\/?$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'Data, then the question it answers',
  );
});

test('the analysis pages do not overflow on a narrow screen', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  for (const path of ['/analysis', '/analysis/czech-league-xg']) {
    await page.goto(path);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(1);
  }
});

test('reduced motion leaves the study page still and readable', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/analysis/czech-league-xg');
  const behavior = await page.evaluate(
    () => getComputedStyle(document.documentElement).scrollBehavior,
  );
  expect(behavior).toBe('auto');
  await expect(page.locator('html')).not.toHaveClass(/intro-run/);
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await expect(page.getByRole('img', { name: /points minus expected points/i })).toBeVisible();
});
