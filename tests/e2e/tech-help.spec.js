import {expect, test} from '@playwright/test';
import {expectKeyboardFocus} from './helpers';

test('a nearby business can find the offer, understand the fee and start an email inquiry', async ({page}) => {
  await page.goto('/');
  await page.getByRole('link', {name: 'See local tech help'}).click();
  await expect(page).toHaveURL(/\/tech-help$/);
  await expect(page.getByRole('heading', {level: 1})).toHaveText('Tech trouble?Let’s figure it out.');
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'https://www.hekswerk.com/tech-help');

  const price = page.getByRole('complementary', {name: 'A first session'});
  await expect(price).toContainText('€95 + VAT');
  await expect(price).toContainText('Up to one hour');
  await expect(price).toContainText('A repair isn’t guaranteed');
  await expect(price).toContainText('A brief follow-up check within a week');

  await page.getByRole('link', {name: 'How a visit works ↓'}).click();
  await expect(page.locator('#how-it-works')).toBeInViewport();
  await page.getByText('What if it needs more time?', {exact: true}).click();
  await expect(page.getByText('Further work is €95/hour plus VAT', {exact: false})).toBeVisible();

  await page.getByText('What if it isn’t fixed in the session?', {exact: true}).click();
  await expect(page.getByText('The follow-up checks whether', {exact: false})).toBeVisible();
  await page.getByText('How do you use AI tools?', {exact: true}).click();
  await expect(page.getByText('Passwords and payment-card details are not shared', {exact: false})).toBeVisible();

  const inquiry = page.getByRole('link', {name: 'Email Levi about tech help'});
  await inquiry.scrollIntoViewIfNeeded();
  await expect(inquiry).toBeVisible();
  const target = new URL(await inquiry.getAttribute('href'));
  expect(target.protocol).toBe('mailto:');
  expect(target.pathname).toBe('levi@hekswerk.com');
  expect(target.searchParams.get('subject')).toBe('Tech help for my business');
  await expect(page.getByRole('link', {name: 'Ask Levi for help'})).toHaveAttribute('href', target.href);
  await expect(page.getByRole('link', {name: 'levi@hekswerk.com', exact: true})).toHaveAttribute(
    'href',
    'mailto:levi@hekswerk.com',
  );
  await page.getByRole('link', {name: 'Privacy and data handling', exact: true}).click();
  await expect(page).toHaveURL(/\/privacy$/);
});

test('the tech-help offer, full pricing and inquiry work without JavaScript', async ({browser, baseURL}, testInfo) => {
  const context = await browser.newContext({
    javaScriptEnabled: false,
    baseURL,
    viewport: testInfo.project.use.viewport,
  });
  try {
    const page = await context.newPage();
    await page.goto('/tech-help');
    await expect(page.getByRole('heading', {level: 1})).toBeVisible();
    await page.getByText('What if it needs more time?', {exact: true}).click();
    await expect(page.getByText('Further work is €95/hour plus VAT', {exact: false})).toBeVisible();
    await page.getByText('What if it isn’t fixed in the session?', {exact: true}).click();
    await expect(page.getByText('You’re paying for investigation and troubleshooting.', {exact: false})).toBeVisible();
    await expect(page.getByRole('link', {name: 'Email Levi about tech help'})).toHaveAttribute('href', /^mailto:/);
    await expectKeyboardFocus(page, page.getByRole('link', {name: 'Ask Levi for help'}));
    await page.getByRole('link', {name: 'Privacy and data handling', exact: true}).click();
    await expect(page).toHaveURL(/\/privacy$/);
  } finally {
    await context.close();
  }
});

test('the offer fits narrow phones, tablets and smaller desktop screens', async ({page}) => {
  for (const width of [320, 768, 1024]) {
    await page.setViewportSize({width, height: 900});
    await page.goto('/tech-help');
    await expect(page.getByRole('heading', {level: 1})).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth), `width ${width}`).toBeLessThanOrEqual(
      width,
    );
    await expect(page.getByRole('link', {name: 'Ask Levi for help'})).toBeVisible();
  }
});
