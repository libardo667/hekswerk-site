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

for (const [path, facts, offer] of [
  [
    '/about',
    [
      'I build with AI agents. I’m the one responsible.',
      'That was a job, not work for a Hekswerk client.',
      'I rebuilt a small version with made-up data.',
      'with help from AI agents, where a few friends play board games together',
      'I haven’t reviewed anybody else’s project yet.',
      'I can’t take paid work until I’m registered as a business in the Netherlands.',
    ],
    ['/', 'How a review works', 'I take one review at a time.'],
  ],
  [
    '/nl/about',
    [
      'Ik bouw met AI-agenten. Ik ben verantwoordelijk.',
      'Dat was een baan, geen werk voor een klant van Hekswerk.',
      'heb ik een kleine versie nagebouwd met verzonnen gegevens.',
      'met hulp van AI-agenten, waarin een paar vrienden samen bordspellen spelen',
      'Ik heb nog nooit een project van iemand anders getest.',
      'Ik mag pas betaald werk doen als ik in Nederland als bedrijf ben ingeschreven.',
    ],
    ['/nl', 'Zo werkt een test', 'Ik doe één test tegelijk.'],
  ],
]) {
  test(`${path} says how the work is made, what was a job and what hasn’t been done yet`, async ({page}) => {
    await page.goto(path);
    for (const fact of facts) await expect(page.getByRole('main')).toContainText(fact);
  });

  test(`${offer[0]} says beside the free offer that there is one review at a time`, async ({page}) => {
    await page.goto(offer[0]);
    const section = page.locator('#how-it-works');
    await expect(section.getByRole('heading', {name: offer[1]})).toBeVisible();
    await expect(section.getByText(offer[2], {exact: true})).toBeVisible();
  });
}

// The AI-evaluation work had a break in it, so a bare "since April 2024" claims too much (BIO-06).
// It is described as work done, because the same page says Levi can't take paid work yet.
for (const [path, wording] of [
  ['/', /on and off since April 2024/i],
  ['/about', /on and off since April 2024, I’ve also done paid work evaluating AI/i],
  ['/nl', /met tussenpozen sinds april 2024/i],
  ['/nl/about', /sinds april 2024 heb ik ook, met tussenpozen, betaald werk gedaan/i],
]) {
  test(`${path} says the AI-evaluation work was on and off`, async ({page}) => {
    await page.goto(path);
    await expect(page.getByRole('main')).toContainText(wording);
  });
}

for (const [path, descriptions, captions] of [
  [
    '/about',
    [
      'Me, smiling, beside a canal with a yellow willow behind me.',
      'Me in a garden with my small brown and white dog, who has both front paws on my knee.',
      'Close-up of a green crocheted sweater with a pattern of white crosses and a braided cord at the neck.',
    ],
    ['Pinto and me.', 'A sweater I crocheted.'],
  ],
  [
    '/nl/about',
    [
      'Ik, lachend, bij een gracht met een gele treurwilg achter me.',
      'Ik in een tuin met mijn kleine bruin-witte hond, die met beide voorpoten op mijn knie staat.',
      'Close-up van een groene gehaakte trui met een patroon van witte kruisjes en een gevlochten koord bij de hals.',
    ],
    ['Pinto en ik.', 'Een trui die ik heb gehaakt.'],
  ],
]) {
  test(`${path} shows every photo, described in the language of the page`, async ({page}) => {
    await page.goto(path);
    for (const name of descriptions) {
      const photo = page.getByRole('main').getByRole('img', {name, exact: true});
      await expect(photo).toBeVisible();
      await photo.scrollIntoViewIfNeeded();
      await expect.poll(() => photo.evaluate((image) => image.naturalWidth)).toBeGreaterThan(0);
    }
    for (const caption of captions)
      await expect(page.getByRole('figure').getByText(caption, {exact: true})).toBeVisible();
  });
}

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
