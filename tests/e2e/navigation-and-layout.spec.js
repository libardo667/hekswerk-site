import {expect, test} from '@playwright/test';
import {blockExternalAssets, contrastRatio, expectKeyboardFocus, publicRoutes} from './helpers';

const navDestinations = ['/#how-it-works', '/about', '/contact?topic=review&source=direct'];
const footerDestinations = [
  '/#how-it-works',
  '/pocket-note',
  '/about',
  '/contact?source=direct',
  '/privacy',
  '/tech-help',
  '/work',
  '/relocation',
  '/research',
];
const repositoryLinks = ['https://github.com/libardo667'];
const siteOrigin = new URL(process.env.PLAYWRIGHT_BASE_URL || 'http://127.0.0.1:4173').origin;

test.beforeEach(async ({page}) => {
  await blockExternalAssets(page);
});

test('cookieless metrics install no third-party beacon or browser storage', async ({page}) => {
  for (const route of publicRoutes) {
    await page.goto(`${route}${route.includes('?') ? '&' : '?'}utm_source=discard-me`);
    await expect(page.locator('script[data-cf-beacon]')).toHaveCount(0);
    expect(
      await page.evaluate(() => ({
        cookie: document.cookie,
        localStorage: window.localStorage.length,
        sessionStorage: window.sessionStorage.length,
      })),
      route,
    ).toEqual({cookie: '', localStorage: 0, sessionStorage: 0});
  }
});

test('pages make no unapproved automatic third-party requests', async ({page}) => {
  for (const route of publicRoutes) {
    const externalRequests = [];
    const record = (request) => {
      const url = new URL(request.url());
      if (url.origin !== siteOrigin && url.protocol.startsWith('http')) externalRequests.push(url.href);
    };
    page.on('request', record);
    await page.goto(route);
    await page.waitForLoadState('networkidle');
    page.off('request', record);
    const uniqueRequests = [...new Set(externalRequests)];
    expect(uniqueRequests, route).toEqual([]);
  }
});

test('conversion events contain only the approved aggregate dimensions across offers', async ({page}) => {
  const events = [];
  await page.route('**/_metrics', async (route) => {
    events.push(route.request().postDataJSON());
    await route.fulfill({status: 204});
  });

  await page.goto('/?utm_source=meetup');
  await expect.poll(() => events.some(({event}) => event === 'review_view')).toBe(true);
  expect(events).toContainEqual({event: 'review_view', page: '/', source: 'outreach.meetup', topic: 'none'});

  await page.goto('/tech-help?utm_source=card');
  await expect.poll(() => events.some(({event}) => event === 'tech_help_view')).toBe(true);
  expect(events).toContainEqual({event: 'tech_help_view', page: '/tech-help', source: 'outreach.card', topic: 'none'});

  await page.goto('/relocation?utm_source=workshop');
  await expect.poll(() => events.some(({event}) => event === 'relocation_view')).toBe(true);
  expect(events).toContainEqual({
    event: 'relocation_view',
    page: '/relocation',
    source: 'outreach.workshop',
    topic: 'none',
  });

  await page.goto('/work?utm_source=linkedin');
  await expect.poll(() => events.some(({event}) => event === 'work_view')).toBe(true);
  expect(events).toContainEqual({event: 'work_view', page: '/work', source: 'outreach.linkedin', topic: 'none'});

  const contactLink = page.getByRole('link', {name: 'Start an automation inquiry'}).first();
  await expect(contactLink).toHaveAttribute('href', '/contact?topic=automation&source=outreach.linkedin');
  await contactLink.click();
  await expect(page).toHaveURL(/\/contact\?topic=automation&source=outreach\.linkedin$/);
  await expect.poll(() => events.some(({event}) => event === 'inquiry_form_started')).toBe(true);

  expect(events).toContainEqual({
    event: 'contact_cta_click',
    page: '/work',
    source: 'outreach.linkedin',
    topic: 'automation',
  });
  expect(events).toContainEqual({
    event: 'inquiry_form_started',
    page: '/contact',
    source: 'outreach.linkedin',
    topic: 'automation',
  });
  for (const event of events) expect(Object.keys(event).sort()).toEqual(['event', 'page', 'source', 'topic']);
});

test('the homepage leads to the review, and every other service is still one step away', async ({page}) => {
  const main = page.locator('main');
  for (const name of ['Tell me what you made', 'Write to me']) {
    await page.goto('/');
    await main.getByRole('link', {name, exact: true}).click();
    await expect(page).toHaveURL(/\/contact\?topic=review&source=direct$/);
    await expect(page.getByLabel('What is this about?')).toHaveValue('review');
  }
  for (const [name, destination] of [
    ['local tech help in The Hague', '/tech-help'],
    ['workflow automation', '/work'],
    ['relocation planning', '/relocation'],
    ['More about me', '/about'],
    ['See how it went wrong, what the fix doesn’t cover, and try it yourself', '/pocket-note'],
  ]) {
    await page.goto('/');
    await main.getByRole('link', {name, exact: true}).click();
    await expect(page).toHaveURL(new RegExp(`${destination}$`));
  }
});

test('the homepage jumps to the story and the steps without hiding them under the menu', async ({page}, testInfo) => {
  await page.goto('/');
  await page.getByRole('link', {name: 'See a promise that broke'}).click();
  const story = page.getByRole('heading', {name: 'It promised to keep a note private. It didn’t.'});
  await expect(story).toBeInViewport();

  await page.goto('/about');
  if (testInfo.project.name.startsWith('mobile')) await page.locator('.navbar__toggle').click();
  const nav = page.locator(testInfo.project.name.startsWith('mobile') ? '.navbar-sidebar' : '.navbar__desktop-links');
  await nav.getByRole('link', {name: 'How a review works'}).click();
  await expect(page).toHaveURL(/\/#how-it-works$/);
  const steps = page.getByRole('heading', {name: 'How a review works'});
  await expect(steps).toBeInViewport();
  const bar = await page.locator('.navbar').boundingBox();
  expect((await steps.boundingBox()).y).toBeGreaterThanOrEqual(bar.y + bar.height);
});

test('why the story matters opens from the keyboard and starts closed', async ({page}) => {
  await page.goto('/');
  const summary = page.getByText('Why does that matter?', {exact: true});
  const reason = page.getByText('Here it was a made-up note.', {exact: false});
  await expect(reason).toBeHidden();
  await summary.focus();
  await page.keyboard.press('Enter');
  await expect(reason).toBeVisible();
});

test('the homepage says what has not been done yet', async ({page}) => {
  await page.goto('/');
  const limits = page.locator('#not-yet');
  await expect(limits.getByText('I haven’t reviewed anybody else’s project yet.', {exact: false})).toBeVisible();
  await expect(limits.getByText('I can’t take paid work until I’m registered', {exact: false})).toBeVisible();
  await expect(limits.getByText('it isn’t a security certificate', {exact: false})).toBeVisible();
});

test('work pricing distinguishes inquiry, scoping, the sprint, and custom work', async ({page}) => {
  await page.goto('/work');
  const summary = page.locator('.offer-summary');
  await expect(summary.locator('strong')).toHaveText('€5,500');
  await expect(summary.getByText('€750 optional scoping')).toBeVisible();
  await expect(summary.getByText('€11,000+ custom multi-system builds')).toBeVisible();
  await summary.getByRole('link', {name: 'Read the 1-page printable brief'}).click();
  await expect(page).toHaveURL(/\/work\/brief$/);

  await page.goto('/work');
  const pricing = page.locator('#pricing');
  await pricing.getByText('How does pricing work?', {exact: true}).click();
  await expect(pricing.getByText('Sending an initial inquiry is free.', {exact: false})).toBeVisible();
  await expect(
    pricing.getByText('credited in full toward an accepted build within 30 days', {exact: false}),
  ).toBeVisible();
  await expect(pricing.getByText('Standard sprints start at €5,500 (excl. VAT).', {exact: false})).toBeVisible();
  await expect(pricing.getByText('Larger custom systems start at €11,000+ (excl. VAT).', {exact: false})).toBeVisible();

  await page.getByRole('link', {name: 'Start an automation inquiry'}).first().click();
  await expect(page).toHaveURL(/\/contact\?topic=automation&source=direct$/);
});

test('referral brief is self-contained, bidirectional on screen, and print-ready', async ({page}) => {
  await page.goto('/work/brief');
  const brief = page.locator('.referral-brief');
  const returnLink = page.locator('.brief-return').getByRole('link', {name: '← Back to Workflow automation'});

  await expect(returnLink).toBeVisible();
  await expect(brief.getByRole('heading', {level: 1})).toHaveText('Make the manual chain reliable.');
  await expect(brief.locator('.brief-example')).toHaveCount(4);
  await expect(brief.locator('.brief-price strong')).toHaveText('€5,500');
  await expect(
    brief.getByText('Your accounts, credentials, data, documentation, and resulting system stay yours.'),
  ).toBeVisible();
  await expect(brief.getByText('Paid employer work, not a Hekswerk client result.')).toBeVisible();
  await expect(brief.getByRole('link', {name: 'www.hekswerk.com/contact'})).toHaveAttribute(
    'href',
    '/contact?topic=automation&source=direct',
  );

  await page.setViewportSize({width: 816, height: 1056});
  await page.emulateMedia({media: 'print'});
  await expect(page.locator('.navbar')).toBeHidden();
  await expect(page.locator('.footer')).toBeHidden();
  await expect(page.locator('.brief-return')).toBeHidden();
  await expect(brief).toHaveCSS('box-shadow', 'none');
  const printHeight = await brief.evaluate((element) => element.getBoundingClientRect().height);
  expect(printHeight).toBeLessThan(950);

  await page.emulateMedia({media: 'screen'});
  await returnLink.click();
  await expect(page).toHaveURL(/\/work$/);
});

test('navigation and footer expose every intended internal destination', async ({page, request}, testInfo) => {
  await page.goto('/');
  if (testInfo.project.name.startsWith('mobile')) {
    await page.locator('.navbar__toggle').click();
    await expect(page.locator('.navbar-sidebar')).toBeVisible();
  }

  const navRoot = testInfo.project.name.startsWith('mobile')
    ? page.locator('.navbar-sidebar')
    : page.locator('.navbar');
  const navHrefs = await navRoot
    .locator('a[href]:not([data-language])')
    .evaluateAll((links) => [
      ...new Set(links.map((link) => link.href.slice(link.origin.length)).filter((href) => href !== '/')),
    ]);
  expect(navHrefs).toEqual(navDestinations);

  if (testInfo.project.name.startsWith('mobile')) await page.locator('.navbar-sidebar__close').click();
  const footer = page.locator('footer');
  const footerInternal = await footer
    .locator('a[href^="/"]')
    .evaluateAll((links) => links.map((link) => link.href.slice(link.origin.length)));
  expect(footerInternal).toEqual(footerDestinations);

  for (const destination of [...new Set([...navDestinations, ...footerDestinations])]) {
    expect((await request.get(destination)).status(), destination).toBe(200);
  }

  const external = await footer
    .locator('a[href^="https://github.com/"]')
    .evaluateAll((links) => links.map((link) => link.href));
  expect(external).toEqual(repositoryLinks);
});

test('all external links suppress the referring page', async ({page}) => {
  for (const route of publicRoutes) {
    await page.goto(route);
    const links = page.locator('a[href^="https://"]');
    for (let index = 0; index < (await links.count()); index += 1) {
      await expect(links.nth(index), `${route} external link ${index + 1}`).toHaveAttribute('rel', /noreferrer/);
    }
  }
});

test('privacy page exposes the actual collection, processors, deletion, and relationship boundaries', async ({
  page,
}) => {
  await page.goto('/privacy');
  for (const heading of [
    'Who is responsible',
    'When you browse the site',
    'What the contact form collects',
    'Where an inquiry goes and what is retained',
    'Why I use an inquiry',
    'International processing',
    'How long I keep an inquiry',
    'Your data-protection rights',
    'No automated decision about your inquiry',
    'An inquiry is not a client relationship',
  ]) {
    await expect(page.getByRole('heading', {name: heading})).toBeVisible();
  }
  await expect(page.getByText('Cloudflare Worker', {exact: false}).last()).toBeVisible();
  await expect(page.getByText('Network Error Logging', {exact: false}).first()).toBeVisible();
  await expect(page.getByText('Resend', {exact: false}).first()).toBeVisible();
  await expect(page.getByText('Proton Mail', {exact: false}).first()).toBeVisible();
  await expect(page.getByText('not end-to-end encrypted', {exact: false}).first()).toBeVisible();
});

test('work page states the AI scoping and legal-advice boundaries', async ({page}) => {
  await page.goto('/work#responsible-automation');
  await page.getByText('What about EU AI Act or regulated workflows?', {exact: true}).click();
  await expect(
    page.getByText('Hekswerk does not certify EU AI Act or privacy compliance', {exact: false}),
  ).toBeVisible();
});

for (const route of publicRoutes) {
  test(`${route} has a stable responsive document`, async ({page}) => {
    await page.goto(route);
    await page.evaluate(() => document.fonts.ready);
    await expect(page.locator('h1')).toHaveCount(1);
    const layout = await page.evaluate(() => {
      const selectors = ['html', 'body', '#site-root', '.main-wrapper'];
      return {
        scrollWidth: document.documentElement.scrollWidth,
        viewportWidth: document.documentElement.clientWidth,
        backgrounds: selectors.map((selector) => getComputedStyle(document.querySelector(selector)).backgroundColor),
      };
    });
    expect(layout.scrollWidth).toBeLessThanOrEqual(layout.viewportWidth);
    expect(layout.backgrounds).toEqual(['rgb(9, 9, 14)', 'rgb(9, 9, 14)', 'rgb(9, 9, 14)', 'rgb(9, 9, 14)']);
  });
}

test('mobile menu opens with every option visible and usable', async ({page}, testInfo) => {
  test.skip(!testInfo.project.name.startsWith('mobile'), 'mobile-only behavior');
  await page.goto('/');
  await page.locator('.navbar__toggle').click();
  const sidebar = page.locator('.navbar-sidebar');
  await expect(sidebar).toBeVisible();
  await expect.poll(async () => (await sidebar.boundingBox())?.x).toBe(0);
  const box = await sidebar.boundingBox();
  expect(box.width).toBeGreaterThanOrEqual(300);
  for (const label of ['How a review works', 'About', 'Contact']) {
    const link = sidebar.getByRole('link', {name: label});
    await expect(link).toBeVisible();
    const linkBox = await link.boundingBox();
    expect(linkBox.x).toBeGreaterThanOrEqual(0);
    expect(linkBox.x + linkBox.width).toBeLessThanOrEqual(await page.evaluate(() => window.innerWidth));
  }
});

test('footer keeps the current two-group hierarchy', async ({page}) => {
  await page.goto('/');
  const footer = page.locator('footer');
  await expect(footer.locator('.footer__title')).toHaveText(['Hekswerk', 'Other things I do']);
  const otherLinks = (await footer.locator('.footer__col').nth(1).locator('.footer__link-item').allTextContents()).map(
    (text) => text.trim(),
  );
  expect(otherLinks).toEqual(['Local tech help', 'Workflow automation', 'Relocation planning', 'Open research']);
});

test('keyboard focus is visible across navigation, actions, links, and controls', async ({page}, testInfo) => {
  test.skip(testInfo.project.name.startsWith('mobile'), 'desktop keyboard path');
  await page.goto('/');
  await expectKeyboardFocus(page, page.locator('.navbar').getByRole('link', {name: 'How a review works', exact: true}));
  await page.goto('/');
  await expectKeyboardFocus(page, page.getByRole('link', {name: 'Tell me what you made'}));
  await page.goto('/');
  await expectKeyboardFocus(page, page.getByRole('link', {name: 'More about me'}));
  await page.goto('/contact');
  await expectKeyboardFocus(page, page.getByRole('textbox', {name: 'Name'}));
});

test('primary, outline, and text links retain readable interactive states', async ({page}, testInfo) => {
  test.skip(testInfo.project.name.startsWith('mobile'), 'desktop pointer and keyboard states');
  await page.goto('/');
  const main = page.locator('main');
  const targets = [
    main.getByRole('link', {name: 'Tell me what you made'}),
    main.getByRole('link', {name: 'See a promise that broke'}),
    main.getByRole('link', {name: 'More about me'}),
  ];
  for (const target of targets) {
    expect(await contrastRatio(target)).toBeGreaterThanOrEqual(4.5);
    await target.hover();
    await page.waitForTimeout(250);
    expect(await contrastRatio(target)).toBeGreaterThanOrEqual(4.5);
    await expectKeyboardFocus(page, target);
    expect(await contrastRatio(target)).toBeGreaterThanOrEqual(4.5);
  }
});
