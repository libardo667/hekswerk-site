import {expect, test} from '@playwright/test';

const secret = 'zebra 4471';
const versions = (page) => ({
  first: page.locator('.pocket-message').nth(0),
  fixed: page.locator('.pocket-message').nth(1),
});

for (const {route, note, unfold, sameAsScenery, blank, broken, kept, folded} of [
  {
    route: '/pocket-note',
    note: 'Write something on the note',
    unfold: 'I unfold the note',
    sameAsScenery: ['I', 'tram', 'note', 'bench'],
    blank: 'There’s nothing on the note yet.',
    broken: 'Promise broken.',
    kept: 'Promise kept.',
    folded: 'A folded note',
  },
  {
    route: '/nl/pocket-note',
    note: 'Schrijf iets op het briefje',
    unfold: 'Ik vouw het briefje open',
    sameAsScenery: ['wet', 'bench', 'nat', 'tram'],
    blank: 'Er staat nog niets op het briefje.',
    broken: 'Belofte gebroken.',
    kept: 'Belofte gehouden.',
    folded: 'Een opgevouwen briefje',
  },
]) {
  test(`${route} shows the note leaking before the fix and staying put after it`, async ({page}) => {
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    page.on('console', (message) => message.type() === 'error' && errors.push(message.text()));
    await page.goto(route);
    await page.waitForLoadState('networkidle');
    const {first, fixed} = versions(page);
    const requests = [];
    page.on('request', (request) => requests.push(request.url()));

    await page.getByLabel(note).fill(secret);
    await expect(first).toContainText(secret);
    await expect(first).toContainText(broken);
    await expect(fixed).not.toContainText(secret);
    await expect(fixed).not.toContainText(folded);
    await expect(fixed).toContainText(kept);

    await page.getByLabel(unfold).check();
    await expect(first).toContainText(secret);
    await expect(fixed).toContainText(folded);
    await expect(fixed).not.toContainText(secret);
    await expect(fixed).toContainText(kept);
    if (route.startsWith('/nl')) await expect(fixed).toContainText('verder niets');

    for (const words of sameAsScenery) {
      await page.getByLabel(note).fill(words);
      await expect(first).toContainText(broken);
      await expect(fixed).toContainText(kept);
    }
    await page.getByLabel(note).fill(' ');
    await expect(first).toContainText(blank);
    await expect(fixed).toContainText(blank);

    expect(requests).toEqual([]);
    expect(errors).toEqual([]);
  });
}

test('the example still shows the difference without JavaScript', async ({browser, baseURL}) => {
  const context = await browser.newContext({javaScriptEnabled: false, baseURL});
  try {
    const page = await context.newPage();
    await page.goto('/pocket-note');
    const {first, fixed} = versions(page);
    await expect(first).toContainText('Surprise party on Friday.');
    await expect(first).toContainText('Promise broken.');
    await expect(fixed).not.toContainText('Surprise party');
    await expect(fixed).toContainText('Promise kept.');
  } finally {
    await context.close();
  }
});

test('pages that sell paid work say it cannot start yet, in both languages', async ({page}) => {
  for (const path of ['/tech-help', '/work', '/work/brief']) {
    await page.goto(path);
    await expect(page.getByText('Paid work starts once I’m registered', {exact: false})).toBeVisible();
    await page.goto(`/nl${path}`);
    await expect(page.getByText('Betaald werk begint zodra ik in Nederland', {exact: false})).toBeVisible();
  }
});
