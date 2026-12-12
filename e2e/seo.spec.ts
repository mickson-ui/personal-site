import { readFileSync, readdirSync } from 'node:fs';
import { expect, test } from '@playwright/test';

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

for (const route of routes) {
  test(`${route} has a canonical URL and a social card`, async ({ page }) => {
    await page.goto(route);
    const title = await page.title();
    expect(title).toContain('Mickson');
    const description = await page.locator('meta[name="description"]').getAttribute('content');
    expect(description && description.length).toBeGreaterThan(20);
    const canonical = page.locator('link[rel="canonical"]');
    await expect(canonical).toHaveAttribute('href', new RegExp(`^https://miksik\\.vercel\\.app`));
    await expect(page.locator('meta[property="og:title"]')).toHaveAttribute('content', title);
    await expect(page.locator('meta[property="og:description"]')).toHaveAttribute(
      'content',
      description ?? '',
    );
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
      'content',
      'https://miksik.vercel.app/og.png',
    );
    await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute(
      'content',
      'summary_large_image',
    );
  });
}

test('home and about publish the person record', async ({ page }) => {
  for (const route of ['/', '/about']) {
    await page.goto(route);
    const data = JSON.parse(
      (await page.locator('script[type="application/ld+json"]').textContent()) ?? '{}',
    );
    expect(data['@type']).toBe('Person');
    expect(data.jobTitle).toBe('Junior Data Analyst');
    expect(data.sameAs).toEqual(['https://github.com/mickson-ui']);
    expect(data.email).toBe('mbonsub9@outlook.com');
    expect(JSON.stringify(data)).not.toMatch(/telephone|streetAddress/i);
  }
});

test('a case study publishes an article', async ({ page }) => {
  await page.goto('/work/boscofam-pos');
  const data = JSON.parse(
    (await page.locator('script[type="application/ld+json"]').textContent()) ?? '{}',
  );
  expect(data['@type']).toBe('Article');
  expect(data.headline).toBe('BoscoFam POS');
  expect(data.url).toBe('https://miksik.vercel.app/work/boscofam-pos');
  await expect(page.locator('meta[property="og:type"]')).toHaveAttribute('content', 'article');
});

test('the analysis desk publishes a creative work for each visible study', async ({ page }) => {
  await page.goto('/analysis');
  const data = JSON.parse(
    (await page.locator('script[type="application/ld+json"]').textContent()) ?? '{}',
  );
  expect(data['@type']).toBe('CollectionPage');
  expect(data.hasPart).toHaveLength(2);
  expect(data.hasPart.every((part: { '@type': string }) => part['@type'] === 'CreativeWork')).toBe(
    true,
  );
  expect(data.hasPart[0].url).toBe('https://miksik.vercel.app/analysis/czech-league-xg');
  expect(JSON.stringify(data)).not.toMatch(/shots-and-passes|shop-sales|library-kpis/);
});

test('an analysis study publishes an article', async ({ page }) => {
  await page.goto('/analysis/czech-league-xg');
  const data = JSON.parse(
    (await page.locator('script[type="application/ld+json"]').textContent()) ?? '{}',
  );
  expect(data['@type']).toBe('Article');
  expect(data.headline).toContain('Czech First League');
  expect(data.url).toBe('https://miksik.vercel.app/analysis/czech-league-xg');
  expect(data.datePublished).toBe('2026-12');
  await expect(page.locator('meta[property="og:type"]')).toHaveAttribute('content', 'article');
});

test('robots.txt points at the sitemap', async ({ page }) => {
  const robots = await (await page.request.get('/robots.txt')).text();
  expect(robots).toContain('User-agent: *');
  expect(robots).toContain('Allow: /');
  expect(robots).toContain('Sitemap: https://miksik.vercel.app/sitemap-index.xml');

  const index = await (await page.request.get('/sitemap-index.xml')).text();
  const locs = [...index.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
  expect(locs?.length).toBeGreaterThan(0);
  const childPath = new URL(locs![0]!).pathname;
  const child = await (await page.request.get(childPath)).text();
  for (const path of [
    '/work',
    '/work/boscofam-pos',
    '/analysis',
    '/analysis/czech-league-xg',
    '/analysis/home-advantage',
    '/about',
    '/cv',
    '/contact',
  ]) {
    expect(child).toContain(`<loc>https://miksik.vercel.app${path}</loc>`);
  }
  for (const path of [
    '/work/oonpay',
    '/work/youth-engagement-center',
    '/work/library-kpi-dashboards',
    '/work/readtoskill',
    '/analysis/shots-and-passes',
    '/analysis/shop-sales',
    '/analysis/open-match-notebooks',
    '/analysis/library-kpis',
  ]) {
    expect(child).not.toContain(`<loc>https://miksik.vercel.app${path}</loc>`);
  }
  expect(child).toContain('<loc>https://miksik.vercel.app/</loc>');
});

test('the open graph image is a PNG', async ({ page }) => {
  const image = await page.request.get('/og.png');
  expect(image.ok()).toBeTruthy();
  expect(image.headers()['content-type']).toContain('image/png');
});
