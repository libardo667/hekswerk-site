import {expect, test} from '@playwright/test';
import {expectKeyboardFocus} from './helpers';

test('a nearby business can find the offer, understand the fee and start an email inquiry', async ({page}) => {
  await page.goto('/');
  await page.getByRole('link', {name: 'local tech help in The Hague'}).click();
  await expect(page).toHaveURL(/\/tech-help$/);
  await expect(page.getByRole('heading', {level: 1})).toHaveText('Local tech help.Like magic.');
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'https://www.hekswerk.com/tech-help');

  const price = page.getByRole('complementary', {name: 'A first session'});
  await expect(price).toContainText('€95 + VAT');
  await expect(price).toContainText('Up to one hour');
  await expect(price).toContainText('No extra work or cost without your approval.');
  await expect(price).not.toContainText('A repair isn’t guaranteed');
  await expect(page.getByText('I speak Dutch and English.', {exact: true})).toBeVisible();
  await expect(price).toContainText('A brief follow-up check within a week');

  await page.getByRole('link', {name: 'How a visit works ↓'}).click();
  await expect(page.locator('#how-it-works')).toBeInViewport();
  await page.getByText('What if it needs more time?', {exact: true}).click();
  await expect(page.getByText('Further work is €95/hour plus VAT', {exact: false})).toBeVisible();

  await page.getByText('What if it isn’t fixed in the session?', {exact: true}).click();
  await expect(page.getByText('A repair isn’t guaranteed.', {exact: false})).toBeVisible();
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
  await expect(page.getByRole('link', {name: 'Email Levi', exact: true})).toHaveAttribute('href', target.href);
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
    await expectKeyboardFocus(page, page.getByRole('link', {name: 'Email Levi', exact: true}));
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
    await expect(page.getByRole('link', {name: 'Email Levi', exact: true})).toBeVisible();
  }
});

test('English and Dutch visitors can open the correct WhatsApp chat without JavaScript', async ({
  browser,
  baseURL,
}, testInfo) => {
  const context = await browser.newContext({
    javaScriptEnabled: false,
    baseURL,
    viewport: testInfo.project.use.viewport,
  });
  try {
    const page = await context.newPage();
    const requests = [];
    await page.route('https://wa.me/**', async (route) => {
      requests.push(route.request().url());
      await route.fulfill({
        status: 200,
        contentType: 'text/html',
        body: '<p>Intercepted chat link; no message sent.</p>',
      });
    });
    for (const [path, label, tagline, languages, hours, question, limitation] of [
      [
        '/tech-help',
        'WhatsApp Levi',
        'Like magic.',
        'I speak Dutch and English.',
        'Messages welcome anytime; I reply during business hours.',
        'What if it isn’t fixed in the session?',
        'A repair isn’t guaranteed.',
      ],
      [
        '/nl/tech-help',
        'Stuur Levi een WhatsAppje',
        'Net magie.',
        'Ik spreek Nederlands en Engels.',
        'Je kunt altijd een bericht sturen; ik antwoord tijdens kantooruren.',
        'Wat als het probleem niet is opgelost?',
        'Een reparatie is niet gegarandeerd.',
      ],
    ]) {
      await page.goto(path);
      await page.evaluate(() => document.fonts.ready);
      await expect(page.getByRole('heading', {level: 1})).toContainText(tagline);
      await expect(page.getByText(languages, {exact: true})).toBeVisible();
      await expect(page.getByText(hours, {exact: true})).toBeVisible();
      await expect(page.getByRole('link', {name: '+31 6 3300 3077', exact: true})).toHaveAttribute(
        'href',
        'https://wa.me/31633003077',
      );
      const links = page.getByRole('link', {name: label, exact: true});
      await expect(links).toHaveCount(2);
      for (const link of await links.all()) {
        await expect(link).toHaveAttribute('href', 'https://wa.me/31633003077');
        await expect(link).toHaveAttribute('rel', /noreferrer/);
      }
      await page.getByText(question, {exact: true}).click();
      await expect(page.getByText(limitation, {exact: false})).toBeVisible();
      const before = requests.length;
      await links.first().click();
      await expect(page).toHaveURL('https://wa.me/31633003077');
      expect(requests.slice(before)).toEqual(['https://wa.me/31633003077']);
    }
  } finally {
    await context.close();
  }
});
