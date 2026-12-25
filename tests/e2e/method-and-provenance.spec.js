import {expect, test} from '@playwright/test';
import {blockExternalAssets} from './helpers';

test.beforeEach(async ({page}) => {
  await blockExternalAssets(page);
});

test('homepage discloses who wrote the tool and that AI tools read shared code', async ({page}) => {
  await page.goto('/');
  await expect(page.getByText('AI agents wrote most of the code.', {exact: false})).toBeVisible();
  await expect(page.getByText('AI tools will read the code you share', {exact: false})).toBeVisible();
});

test('work page states how the work is built and the AI data boundary', async ({page}) => {
  await page.goto('/work');
  await page.getByText('How do you use AI and handle private data?', {exact: true}).click();
  await expect(
    page.getByText('I do not send your passwords, production data, or confidential records to AI tools', {
      exact: false,
    }),
  ).toBeVisible();
});

test('about page discloses the AI-assisted working method and paid employer provenance', async ({page}) => {
  await page.goto('/about');
  await expect(
    page.getByText('I build with AI coding agents that run under my direction and review', {exact: false}),
  ).toBeVisible();
  await expect(page.getByText('Hand-written by Levi', {exact: false})).toBeVisible();
  await expect(page.getByText('Paid employer work, not a Hekswerk client result.', {exact: false})).toBeVisible();
});

test('retired /work/selected-work routes 301-redirect cleanly to /about#background in English and Dutch', async ({
  request,
  baseURL,
}) => {
  for (const [from, toPath] of [
    ['/work/selected-work', '/about'],
    ['/nl/work/selected-work', '/nl/about'],
  ]) {
    const response = await request.get(from, {maxRedirects: 0});
    expect(response.status()).toBe(301);
    const destination = new URL(response.headers().location, baseURL);
    expect(destination.pathname).toBe(toPath);
    expect(destination.hash).toBe('#background');
  }
});
