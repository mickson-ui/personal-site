import { expect, test } from '@playwright/test';

test('Work keeps its visible label and accessible name through keyboard focus', async ({
  page,
}) => {
  await page.goto('/');
  const work = page.getByRole('navigation', { name: 'Primary' }).getByRole('link', {
    name: 'Work [4]',
    exact: true,
  });
  await page.keyboard.press('Tab');
  await page.keyboard.press('Tab');
  await page.keyboard.press('Tab');
  await expect(work).toBeFocused();
  await expect(work).toHaveAccessibleName('Work [4]');
  await expect(work.locator('.nav-count')).toHaveText('[4]');
  await expect(work.locator('.roll-face:not(.roll-rust)').first()).toHaveCSS('transform', 'none');
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL('/work');
});

for (const width of [320, 390, 1024, 1280, 1440]) {
  test(`headline text fits at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    for (const path of ['/', '/work/bookstore']) {
      await page.goto(path);
      const heading = page.getByRole('heading', { level: 1 });
      await expect(heading).toBeVisible();
      if (path === '/') await expect(heading).toContainText('people can actually use.');
      const visibleText = await heading.evaluate(async (element) => {
        await document.fonts.ready;
        const bounds = element.getBoundingClientRect();
        const nodes = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
        let text = nodes.nextNode();
        while (text) {
          if (text.textContent?.trim()) {
            const range = document.createRange();
            range.selectNodeContents(text);
            for (const rect of range.getClientRects()) {
              if (
                rect.left < bounds.left - 1 ||
                rect.right > Math.min(innerWidth, bounds.right) + 1
              ) {
                return false;
              }
            }
          }
          text = nodes.nextNode();
        }
        return true;
      });
      expect(visibleText).toBe(true);
    }
  });
}

test('held projects have no public route or case-study links', async ({ page }) => {
  const hidden = [
    '/work/oonpay',
    '/work/youth-engagement-center',
    '/work/library-kpi-dashboards',
    '/work/readtoskill',
  ];
  for (const route of ['/', '/work', '/cv']) {
    await page.goto(route);
    for (const missing of hidden) {
      await expect(page.locator(`a[href$="${missing}"]`)).toHaveCount(0);
    }
    await expect(page.getByText(/\[Placeholder\]|Portrait · to come/)).toHaveCount(0);
  }
  for (const route of hidden) expect((await page.request.get(route)).status()).toBe(404);
  expect((await page.request.get('/_astro/invoice.Di7YinGj.png')).status()).toBe(404);
});
