import {expect, test} from '@playwright/test';

const secret = 'zebra 4471';
const versions = (page) => ({
  first: page.locator('.pocket-message').nth(0),
  fixed: page.locator('.pocket-message').nth(1),
});

for (const {route, note, unfold, sameAsScenery, blank, broken, kept, folded, label} of [
  {
    route: '/pocket-note',
    note: 'Write something on the note',
    unfold: 'I unfold the note',
    sameAsScenery: ['I', 'tram', 'note', 'bench'],
    blank: 'There’s nothing on the note yet.',
    broken: 'Promise broken.',
    kept: 'Promise kept.',
    folded: 'A folded note',
    label: 'After the first fix',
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
    label: 'Na de eerste oplossing',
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

    await expect(fixed.getByRole('heading')).toHaveText(label);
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

// This keeps the list complete in both languages. Whether it is true is checked against the private code (POC-08).
test('the story lists what the fix does not cover, in both languages', async ({page}) => {
  for (const [path, heading, gaps] of [
    [
      '/pocket-note',
      'What the fix doesn’t cover',
      [
        'those words are sent at that moment',
        'what’s in the name gets out',
        'can sometimes find out that it’s on there',
        'but not what’s written on it',
        'goes along with what it says',
      ],
    ],
    [
      '/nl/pocket-note',
      'Wat de oplossing niet dekt',
      [
        'worden die woorden op dat moment verstuurd',
        'wat in de naam staat, komt naar buiten',
        'er soms achter komen dat het erop staat',
        'maar niet wat erop staat',
        'gaat mee met wat erop staat',
      ],
    ],
  ]) {
    await page.goto(path);
    const list = page
      .getByRole('heading', {name: heading})
      .locator('xpath=following-sibling::*[1]')
      .getByRole('listitem');
    await expect(list).toHaveCount(gaps.length);
    for (const [index, gap] of gaps.entries()) await expect(list.nth(index)).toContainText(gap);
  }
});

test('the homepage and the story say where the second leak was open, and what was not checked', async ({page}) => {
  for (const [path, ...sentences] of [
    [
      '/',
      'fixed before that part was switched on in the city people visit. But some notes could still get out other ways, and that was open there for about two hours.',
    ],
    [
      '/nl',
      'voordat dat deel aanging in de stad waar mensen komen. Maar sommige briefjes konden nog op andere manieren naar buiten, en dat stond daar ongeveer twee uur open.',
    ],
    [
      '/pocket-note',
      'This time it was open in the city people visit, for about two hours.',
      'I haven’t checked whether somebody standing there had just picked one up.',
    ],
    [
      '/nl/pocket-note',
      'Deze keer stond het open in de stad waar mensen komen, ongeveer twee uur lang.',
      'Ik heb niet nagekeken of iemand die daar stond er net een had opgepakt.',
    ],
  ]) {
    await page.goto(path);
    for (const sentence of sentences) await expect(page.getByRole('main')).toContainText(sentence);
    // That sentence reassures more than it proves, so it only stands in the story, next to what wasn't checked.
    const reassurance = page.getByRole('main').getByText(/Only two things had been tried|twee dingen geprobeerd/);
    await expect(reassurance).toHaveCount(path.endsWith('/pocket-note') ? 1 : 0);
  }
});
