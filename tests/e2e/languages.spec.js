import {expect, test} from '@playwright/test';
import {publicRoutes} from './helpers';

const english = publicRoutes.filter((route) => !route.startsWith('/nl'));
const dutch = (route) => `/nl${route === '/' ? '' : route}`;

test('every public page has a complete Dutch counterpart and a matching English switch', async ({page}) => {
  for (const route of english) {
    await page.goto(dutch(route));
    await page.evaluate(() => document.fonts.ready);
    await expect(page.locator('html')).toHaveAttribute('lang', 'nl');
    await expect(page.locator('a[data-language="nl"]')).toBeVisible();
    await expect(page.locator('a[data-language="nl"]')).toHaveAttribute('aria-current', 'true');
    await expect(page.locator('a[data-language="en"]')).toHaveAttribute('href', route);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      'href',
      'https://www.hekswerk.com' + dutch(route),
    );
    await expect(page.locator('link[hreflang="en"]')).toHaveAttribute('href', 'https://www.hekswerk.com' + route);
    await expect(page.locator('h1')).toHaveCount(1);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      await page.evaluate(() => innerWidth),
    );
    await page.locator('a[data-language="en"]').click();
    await expect(page).toHaveURL(new RegExp(route === '/' ? '/$' : route + '$'));
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  }
});

test('language switching keeps the page, query and anchor and navigation stays Dutch', async ({page}, testInfo) => {
  await page.goto('/work?topic=automation');
  await page.evaluate(() => {
    window.location.hash = 'pricing';
  });
  await expect(page.locator('a[data-language="nl"]')).toHaveAttribute('href', '/nl/work?topic=automation#pricing');
  await page.locator('a[data-language="nl"]').click();
  await expect(page).toHaveURL(/\/nl\/work\?topic=automation#pricing$/);
  await expect(page.getByRole('heading', {name: 'Tarieven, eigendom en grenzen'})).toBeVisible();
  if (testInfo.project.name.startsWith('mobile'))
    await page.getByRole('button', {name: 'Navigatiemenu openen'}).click();
  const nav = testInfo.project.name.startsWith('mobile')
    ? page.locator('.navbar-sidebar')
    : page.locator('.navbar__desktop-links');
  await nav.getByRole('link', {name: 'Over mij', exact: true}).click();
  await expect(page).toHaveURL(/\/nl\/about$/);
  await expect(page.getByRole('heading', {level: 1})).toHaveText(
    'Zorgvuldig gebouwde systemen, met een duidelijke overdracht.',
  );
});

test('the Dutch form hydrates in Dutch, validates in Dutch and submits canonical field values', async ({page}) => {
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  const payloads = [];
  await page.route('https://hekswerk-intake.levi-020.workers.dev/**', async (route) => {
    payloads.push(route.request().postDataJSON());
    await route.fulfill({status: 200, contentType: 'application/json', body: JSON.stringify({ok: true})});
  });
  await page.goto('/nl/contact?topic=automation');
  await expect(page.getByRole('button', {name: 'Aanvraag versturen', exact: true})).toBeVisible();
  await page.getByRole('button', {name: 'Aanvraag versturen', exact: true}).click();
  expect(payloads).toEqual([]);
  await expect
    .poll(() => page.getByLabel('Naam', {exact: true}).evaluate((field) => field.validationMessage))
    .toBe('Vul dit veld in.');
  await page.getByLabel('Naam', {exact: true}).fill('Testbedrijf');
  await page.getByLabel('E-mail', {exact: true}).fill('test@example.invalid');
  await page.getByLabel('Welk proces herhaalt zich?', {exact: true}).fill('Een terugkerende testtaak');
  await page
    .getByLabel('Bevat dit proces gevoelige of gereguleerde informatie?', {exact: false})
    .selectOption({label: 'Nee'});
  await page.getByRole('checkbox').check();
  await page.getByRole('button', {name: 'Aanvraag versturen', exact: true}).click();
  await expect(page.getByRole('status')).toHaveText('Bedankt. Je aanvraag is verstuurd.');
  expect(payloads).toHaveLength(1);
  expect(payloads[0]).toMatchObject({
    form_type: 'automation',
    sensitive_or_regulated: 'No',
    topic: 'Workflow automation',
  });
  await page.getByRole('combobox', {name: 'Waar gaat het over?', exact: true}).selectOption('tech-help');
  await expect(page.getByLabel('Wat werkt er niet, en wanneer ben je beschikbaar?', {exact: true})).toBeVisible();
  await page.getByRole('combobox', {name: 'Waar gaat het over?', exact: true}).selectOption('research');
  await expect(page.getByLabel('Wat wil je onderzoeken of bespreken?', {exact: true})).toBeVisible();
  await page.getByRole('combobox', {name: 'Waar gaat het over?', exact: true}).selectOption('relocation');
  await expect(page.getByLabel('Waar wil je hulp bij?', {exact: true})).toBeVisible();
  expect(errors).toEqual([]);
});

test('the Dutch form reports a failed delivery in Dutch with the email fallback', async ({page}) => {
  await page.route('https://hekswerk-intake.levi-020.workers.dev/**', (route) =>
    route.fulfill({status: 503, contentType: 'application/json', body: JSON.stringify({error: 'Email unavailable'})}),
  );
  await page.goto('/nl/contact?topic=general');
  await page.getByLabel('Naam', {exact: true}).fill('Testbedrijf');
  await page.getByLabel('E-mail', {exact: true}).fill('test@example.invalid');
  await page.getByLabel('Wat wil je vragen of vertellen?', {exact: true}).fill('Een testvraag');
  await page.getByRole('checkbox').check();
  await page.getByRole('button', {name: 'Aanvraag versturen', exact: true}).click();
  await expect(page.getByRole('status')).toHaveText(
    'Het formulier kon niet worden verstuurd. Je kunt ook mailen naar levi@hekswerk.com.',
  );
});

test('Dutch reading and language selection work without JavaScript', async ({browser, baseURL}, testInfo) => {
  const context = await browser.newContext({
    javaScriptEnabled: false,
    baseURL,
    viewport: testInfo.project.use.viewport,
  });
  try {
    const page = await context.newPage();
    await page.goto('/tech-help');
    await page.locator('a[data-language="nl"]').click();
    await expect(page).toHaveURL(/\/nl\/tech-help$/);
    await expect(page.getByRole('heading', {level: 1})).toContainText('Lokale IT-hulp.');
    await expect(page.getByRole('heading', {level: 1})).toContainText('Net magie.');
    await expect(page.getByRole('link', {name: 'Mail Levi', exact: true})).toHaveAttribute('href', /^mailto:/);
    await page.goto('/nl/contact');
    await expect(page.locator('noscript p').filter({hasText: 'Dit formulier heeft JavaScript nodig.'})).toBeVisible();
    await page
      .getByRole('link', {name: 'privacyverklaring en informatie over gegevensverwerking', exact: true})
      .click();
    await expect(page).toHaveURL(/\/nl\/privacy$/);
    await expect(page.getByRole('heading', {name: 'Je privacyrechten'})).toBeVisible();
  } finally {
    await context.close();
  }
});

test('unknown Dutch routes retain HTTP 404 and a Dutch error page', async ({page}) => {
  const response = await page.goto('/nl/this-page-does-not-exist');
  expect(response.status()).toBe(404);
  await expect(page.locator('html')).toHaveAttribute('lang', 'nl');
  await expect(page.getByRole('heading', {level: 1})).toHaveText('Op dit adres staat geen pagina.');
});

test('the relocation route under /nl/relocation has complete Dutch copy and working language switches', async ({
  page,
}) => {
  await page.goto('/nl/relocation');
  await expect(page.locator('html')).toHaveAttribute('lang', 'nl');
  await expect(page.getByRole('heading', {level: 1})).toHaveText('Breng de onderdelen van je verhuizing bij elkaar.');
  await page.getByText('Waar stopt de coördinatie?', {exact: true}).click();
  await expect(page.getByText('Hekswerk doet geen juridische,', {exact: false})).toBeVisible();
  await page.locator('a[data-language="en"]').click();
  await expect(page).toHaveURL(/\/relocation$/);
  await expect(page.getByRole('heading', {level: 1})).toHaveText('Bring the pieces of your move together.');
  await page.locator('a[data-language="nl"]').click();
  await expect(page).toHaveURL(/\/nl\/relocation$/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'nl');
});

test('language selection and navigation fit intermediate screens without clipped controls', async ({page}) => {
  for (const width of [320, 768, 1024, 1200, 1280]) {
    await page.setViewportSize({width, height: 900});
    await page.goto('/nl/tech-help');
    await page.evaluate(() => document.fonts.ready);
    const navbar = page.locator('.navbar');
    const controls = navbar.locator(
      '.navbar__desktop-links a:visible, .language-switch a, .navbar__cta:visible, .navbar__toggle:visible',
    );
    const nav = await navbar.boundingBox();
    for (const control of await controls.all()) {
      const box = await control.boundingBox();
      expect(box.y, `top at ${width}`).toBeGreaterThanOrEqual(nav.y);
      expect(box.y + box.height, `bottom at ${width}`).toBeLessThanOrEqual(nav.y + nav.height);
    }
    await expect(page.locator('a[data-language="nl"]')).toBeVisible();
  }
});
