import AxeBuilder from '@axe-core/playwright';
import {expect, test} from '@playwright/test';

const moveURL = process.env.PLAYWRIGHT_MOVE_URL || 'http://127.0.0.1:4174/';

test('a visitor can assess the pilot, expand its scope and reach the email inquiry', async ({page}, testInfo) => {
  await page.goto(moveURL);
  await expect(page.getByRole('heading', {level: 1})).toHaveText('Bring the pieces of your move together.');
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'https://move.hekswerk.com/');
  await expect(page.locator('meta[property="og:title"]')).toHaveAttribute('content', await page.title());
  await expect(page.locator('meta[property="og:description"]')).toHaveAttribute('content', /Planning a move abroad/);
  await expect(page.locator('html')).toHaveCSS('background-color', 'rgb(9, 9, 14)');
  await expect(page.locator('h1')).toHaveCSS('font-size', '40px');
  const mark = page.locator('.brand img');
  await expect(mark).toBeVisible();
  await expect.poll(() => mark.evaluate((image) => image.naturalWidth)).toBeGreaterThan(0);
  expect(await page.evaluate(async () => (await document.fonts.load('540 40px Fraunces'))[0]?.status)).toBe('loaded');
  await expect(page.getByText('Fictional example. Your plan follows your move.')).toBeVisible();
  await expect(page.locator('body')).not.toContainText(
    /eight.hour|3 hours 35|75.minute|10 agreed source|two consolidated update/i,
  );

  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({path: testInfo.outputPath('relocation-page.png'), fullPage: true});

  await page.getByRole('link', {name: 'Explore the free pilot'}).click();
  await expect(page).toHaveURL(/#pilot$/);
  const pilot = page.getByRole('region', {name: 'A free four-week pilot.'});
  await expect(pilot.getByText('$0', {exact: true})).toBeVisible();
  const scope = pilot.locator('summary');
  await scope.focus();
  await page.keyboard.press('Enter');
  await expect(pilot.getByText(/We agree on priorities/)).toBeVisible();
  await page.keyboard.press('Enter');
  await expect(pilot.getByText(/We agree on priorities/)).not.toBeVisible();
  await expect(pilot.getByRole('link', {name: 'Ask about the pilot'})).toHaveAttribute(
    'href',
    'mailto:levi@hekswerk.com?subject=Relocation%20pilot%20inquiry',
  );
  await expect(page.getByRole('link', {name: 'Email Levi', exact: true})).toHaveAttribute(
    'href',
    'mailto:levi@hekswerk.com?subject=Relocation%20inquiry',
  );
  await expect(page.getByRole('link', {name: 'levi@hekswerk.com', exact: true})).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
    page.viewportSize().width,
  );
  for (const summary of await page.locator('summary').all()) {
    if (!(await summary.evaluate((element) => element.parentElement.open))) await summary.click();
  }
  expect((await new AxeBuilder({page}).analyze()).violations).toEqual([]);
  await page.setViewportSize({width: 320, height: 844});
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
});

test('working boundaries remain readable and accessible without JavaScript', async ({browser}, testInfo) => {
  const context = await browser.newContext({javaScriptEnabled: false, viewport: testInfo.project.use.viewport});
  const page = await context.newPage();
  const externalRequests = [];
  page.on('request', (request) => {
    if (new URL(request.url()).origin !== new URL(moveURL).origin) externalRequests.push(request.url());
  });
  await page.goto(moveURL);
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', {name: 'Skip to content'})).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('main')).toBeFocused();
  await page.getByRole('link', {name: 'Meet Levi', exact: true}).click();
  const ai = page.getByText('How will you use my information and AI?', {exact: true});
  await ai.focus();
  await page.keyboard.press('Enter');
  await expect(page.getByText(/removing names does not make/)).toBeVisible();
  const boundaries = page.getByText('Where does the coordination stop?', {exact: true});
  await boundaries.focus();
  await page.keyboard.press('Enter');
  await expect(page.getByText(/Hekswerk does not make legal/)).toBeVisible();
  await expect(page.getByText(/emergency or on-call support/)).toBeVisible();
  await expect(page.locator('script')).toHaveCount(0);
  expect(externalRequests).toEqual([]);
  expect(await page.evaluate(() => ({local: localStorage.length, session: sessionStorage.length}))).toEqual({
    local: 0,
    session: 0,
  });
  await context.close();
});
