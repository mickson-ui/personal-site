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

test('a connected form shows validation errors and does not call the endpoint', async ({
  page,
}) => {
  const errors = trackErrors(page);
  let posted = false;
  await page.route('https://api.web3forms.com/submit', async (route) => {
    posted = true;
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ success: true }),
    });
  });

  await page.goto('/contact');
  await expect(page.locator('#contact-form')).toBeVisible();
  await expect(page.locator('input[name="botcheck"]')).toHaveCount(1);
  await page.getByRole('button', { name: 'Send message' }).click();
  await expect(page.locator('#name-error')).toHaveText('Enter a name.');
  await expect(page.locator('#email-error')).toHaveText('Enter an email address.');
  await expect(page.locator('#message-error')).toHaveText('Enter a message.');
  await expect(page.locator('#name')).toHaveAttribute('aria-invalid', 'true');
  await expect(page.locator('#contact-status')).toContainText('needs a few fixes');
  expect(posted).toBe(false);

  await page.getByLabel('Name').fill('Ada');
  await page.getByLabel('Email').fill('not-an-email');
  await page.getByLabel('Message').fill('Hello');
  await page.getByRole('button', { name: 'Send message' }).click();
  await expect(page.locator('#email-error')).toHaveText(
    'Enter an email address with a name and a domain.',
  );
  expect(posted).toBe(false);

  const results = await new AxeBuilder({ page }).analyze();
  expect(results.violations, JSON.stringify(results.violations, null, 2)).toEqual([]);
  expect(errors).toEqual([]);
});

test('a valid note is posted to the mocked endpoint', async ({ page }) => {
  await page.route('https://api.web3forms.com/submit', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ success: true }),
    });
  });
  await page.goto('/contact');
  await page.getByLabel('Name').fill('Ada');
  await page.getByLabel('Email').fill('ada@example.com');
  await page.getByLabel('Message').fill('Hello from the test.');
  await page.getByRole('button', { name: 'Send message' }).click();
  await expect(page.locator('#contact-status')).toHaveText('The message was sent.');
});
