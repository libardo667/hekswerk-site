import {expect, test} from '@playwright/test';
import {blockExternalAssets} from './helpers';

test.beforeEach(async ({page}) => {
  await blockExternalAssets(page);
});

test('relocation page shares the unified site navigation and connects directly to relocation intake', async ({
  page,
}, testInfo) => {
  await page.goto('/relocation');
  await expect(page.getByRole('heading', {level: 1})).toHaveText('Bring the pieces of your move together.');
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'https://www.hekswerk.com/relocation');

  // The shared menu and footer let the visitor move freely to any other part of Hekswerk without hitting Back
  if (testInfo.project.name.startsWith('mobile')) {
    await page.locator('.navbar__toggle').click();
    await expect(page.locator('.navbar-sidebar')).toBeVisible();
  }
  const navRoot = testInfo.project.name.startsWith('mobile')
    ? page.locator('.navbar-sidebar')
    : page.locator('.navbar');
  await expect(navRoot.getByRole('link', {name: 'How a review works', exact: true})).toHaveAttribute(
    'href',
    '/#how-it-works',
  );
  await expect(page.locator('footer').getByRole('link', {name: 'Local tech help', exact: true})).toHaveAttribute(
    'href',
    '/tech-help',
  );
  await expect(navRoot.getByRole('link', {name: 'Contact', exact: true})).toHaveAttribute(
    'href',
    /\/contact\?topic=relocation/,
  );
  if (testInfo.project.name.startsWith('mobile')) {
    await page.locator('.navbar-sidebar__close').click();
  }

  await page.getByText('Where does coordination stop?', {exact: true}).click();
  await expect(page.getByText('Hekswerk does not submit forms on your behalf', {exact: false})).toBeVisible();

  await page.getByRole('link', {name: 'Ask about the free pilot'}).click();
  await expect(page).toHaveURL(/\/contact\?topic=relocation/);
  await expect(page.getByLabel('What is this about?')).toHaveValue('relocation');
});

test('relocation boundaries remain readable without JavaScript', async ({browser, baseURL}, testInfo) => {
  const context = await browser.newContext({
    javaScriptEnabled: false,
    baseURL,
    viewport: testInfo.project.use.viewport,
  });
  try {
    const page = await context.newPage();
    await page.goto('/relocation');
    await page.getByText('Where does coordination stop?', {exact: true}).click();
    await expect(page.getByText('Hekswerk does not make legal', {exact: false})).toBeVisible();
    await page.getByText('How do you handle privacy and AI tools?', {exact: true}).click();
    await expect(page.getByText('Leave addresses, identity numbers', {exact: false})).toBeVisible();
  } finally {
    await context.close();
  }
});
