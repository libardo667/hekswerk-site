import {expect, test} from '@playwright/test';
import {blockExternalAssets} from './helpers';

const reviewQuestion = 'What did you make, who uses it, and what’s the one promise it has to keep?';
const endpoint = 'https://hekswerk-intake.levi-020.workers.dev/';

test.beforeEach(async ({page}) => {
  await blockExternalAssets(page);
  await page.route(endpoint, (route) => route.abort('blockedbyclient'));
});

for (const [query, topic] of [
  ['', 'review'],
  ['?topic=review', 'review'],
  ['?topic=tech-help', 'tech-help'],
  ['?topic=automation', 'automation'],
  ['?topic=research', 'research'],
  ['?topic=relocation', 'relocation'],
  ['?topic=unknown', 'review'],
]) {
  test(`contact topic ${query || 'defaults safely'}`, async ({page}) => {
    await page.goto(`/contact${query}`);
    await expect(page.getByLabel('What is this about?')).toHaveValue(topic);
  });
}

test('each topic reveals only its intended fields', async ({page}) => {
  await page.goto('/contact');
  await expect(page.getByLabel(reviewQuestion)).toBeVisible();
  await expect(page.getByLabel('Business or neighborhood Optional')).toHaveCount(0);

  await page.getByLabel('What is this about?').selectOption('tech-help');
  await expect(page.getByLabel(reviewQuestion)).toHaveCount(0);
  await expect(page.getByLabel('Business or neighborhood Optional')).toBeVisible();
  await expect(page.getByLabel('What is not working, and when are you available?')).toBeVisible();
  await expect(page.getByLabel('What process repeats?')).toHaveCount(0);

  await page.getByLabel('What is this about?').selectOption('automation');
  for (const label of [
    'Organization Optional',
    'What process repeats?',
    'What tools or systems are involved? Optional',
    'Does this workflow involve sensitive or regulated information?',
  ]) {
    await expect(page.getByLabel(label)).toBeVisible();
  }
  await expect(page.getByLabel('What is not working, and when are you available?')).toHaveCount(0);

  await page.getByLabel('What is this about?').selectOption('research');
  await expect(page.getByLabel('What would you like to explore or discuss?')).toBeVisible();
  await expect(page.getByLabel('What process repeats?')).toHaveCount(0);

  await page.getByLabel('What is this about?').selectOption('general');
  await expect(page.getByLabel('What would you like to ask or tell me?')).toBeVisible();

  await page.getByLabel('What is this about?').selectOption('relocation');
  await expect(page.getByLabel('What would you like help with?')).toBeVisible();
  await expect(page.getByText('Do not include an address, identity number')).toBeVisible();
  await expect(page.getByLabel('What would you like to ask or tell me?')).toHaveCount(0);
});

test('native validation protects the shared and automation-required fields', async ({page}) => {
  await page.goto('/contact?topic=automation');
  const form = page.locator('form.contact-form');
  await expect(form).not.toHaveJSProperty('noValidate', true);
  for (const control of [
    page.getByLabel('Name'),
    page.getByLabel('Email'),
    page.getByLabel('What process repeats?'),
    page.getByLabel('Does this workflow involve sensitive or regulated information?'),
    page.getByRole('checkbox'),
  ]) {
    await expect(control).toHaveAttribute('required', '');
  }

  await page.getByLabel('Name').fill('Ada');
  await page.getByLabel('Email').fill('not-an-email');
  await page.getByLabel('What process repeats?').fill('A workflow');
  await page.getByLabel('Does this workflow involve sensitive or regulated information?').selectOption('No');
  await page.getByRole('checkbox').check();
  await page.getByRole('button', {name: 'Send inquiry'}).click();
  const emailValidity = await page
    .getByLabel('Email')
    .evaluate((input) => ({valid: input.validity.valid, message: input.validationMessage}));
  expect(emailValidity.valid).toBe(false);
  expect(emailValidity.message.length).toBeGreaterThan(0);
});

test('a review request from the homepage carries one message', async ({page}) => {
  let payload;
  await page.route(endpoint, async (route) => {
    payload = route.request().postDataJSON();
    await route.fulfill({status: 200, contentType: 'application/json', body: JSON.stringify({ok: true})});
  });
  await page.goto('/');
  await page.getByRole('link', {name: 'Tell me what you made'}).click();
  await page.getByLabel('Name').fill('Ada');
  await page.getByLabel('Email').fill('ada@example.com');
  await page.getByLabel(reviewQuestion).fill('A photo album for my family. Nobody else can open it.');
  await page.getByRole('checkbox').check();
  await page.getByRole('button', {name: 'Send inquiry'}).click();
  await expect(page.getByRole('status')).toHaveText('Thank you. Your inquiry has been sent.');
  expect(payload).toEqual({
    schema_version: 2,
    form_type: 'review',
    name: 'Ada',
    email: 'ada@example.com',
    topic: 'Something you built with AI',
    privacy_acknowledged: true,
    website: '',
    message: 'A photo album for my family. Nobody else can open it.',
  });
});

test('tech-help submission carries only its concise payload', async ({page}) => {
  let payload;
  await page.route(endpoint, async (route) => {
    payload = route.request().postDataJSON();
    await route.fulfill({status: 200, contentType: 'application/json', body: JSON.stringify({ok: true})});
  });
  await page.goto('/contact?topic=tech-help');
  await page.getByLabel('Name').fill('Ada');
  await page.getByLabel('Email').fill('ada@example.com');
  await page.getByLabel('Business or neighborhood Optional').fill('Weimarstraat bike shop');
  await page
    .getByLabel('What is not working, and when are you available?')
    .fill('Card reader drops Wi-Fi around noon. Free Tuesday morning.');
  await page.getByRole('checkbox').check();
  await page.getByRole('button', {name: 'Send inquiry'}).click();
  await expect(page.getByRole('status')).toHaveText('Thank you. Your inquiry has been sent.');
  expect(payload).toEqual({
    schema_version: 2,
    form_type: 'tech-help',
    name: 'Ada',
    email: 'ada@example.com',
    topic: 'Local tech help (The Hague)',
    privacy_acknowledged: true,
    website: '',
    business_or_area: 'Weimarstraat bike shop',
    message: 'Card reader drops Wi-Fi around noon. Free Tuesday morning.',
  });
});

test('automation submission carries only its intended fields and honeypot', async ({page}) => {
  const metricEvents = [];
  await page.route('**/_metrics', async (route) => {
    metricEvents.push(route.request().postDataJSON());
    await route.fulfill({status: 204});
  });
  let payload;
  await page.route(endpoint, async (route) => {
    payload = route.request().postDataJSON();
    await route.fulfill({status: 200, contentType: 'application/json', body: JSON.stringify({ok: true})});
  });
  await page.goto('/contact?topic=automation&utm_source=directory');
  const honeypot = page.locator('input[name="website"]');
  await expect(honeypot).toHaveCount(1);
  await expect(honeypot).toHaveAttribute('tabindex', '-1');
  await page.getByLabel('Name').fill('Ada');
  await page.getByLabel('Email').fill('ada@example.com');
  await page.getByLabel('Organization Optional').fill('Example practice');
  await page.getByLabel('What process repeats?').fill('Intake gets copied by hand.');
  await page.getByLabel('What tools or systems are involved? Optional').fill('Email and Sheets');
  await page.getByLabel('Does this workflow involve sensitive or regulated information?').selectOption('Unsure');
  await page.getByRole('checkbox').check();
  await page.getByRole('button', {name: 'Send inquiry'}).click();
  await expect(page.getByRole('status')).toHaveText('Thank you. Your inquiry has been sent.');
  expect(payload).toEqual({
    schema_version: 2,
    form_type: 'automation',
    name: 'Ada',
    email: 'ada@example.com',
    topic: 'Workflow automation',
    privacy_acknowledged: true,
    website: '',
    organization: 'Example practice',
    repeating_process: 'Intake gets copied by hand.',
    systems_involved: 'Email and Sheets',
    current_problem: '',
    approximate_frequency: '',
    desired_timing: '',
    sensitive_or_regulated: 'Unsure',
  });
  await expect.poll(() => metricEvents.some(({event}) => event === 'inquiry_form_submitted')).toBe(true);
  expect(metricEvents).toContainEqual({
    event: 'inquiry_form_submitted',
    page: '/contact',
    source: 'outreach.directory',
    topic: 'automation',
  });
  expect(JSON.stringify(metricEvents)).not.toContain('Ada');
  expect(JSON.stringify(metricEvents)).not.toContain('ada@example.com');
  expect(JSON.stringify(metricEvents)).not.toContain('Intake gets copied by hand.');
  await expect(page.getByLabel('Name')).toHaveValue('');
  await expect(page.getByLabel('What is this about?')).toHaveValue('automation');
});

test('honeypot acceptance is not counted as a successful inquiry', async ({page}) => {
  const metricEvents = [];
  await page.route('**/_metrics', async (route) => {
    metricEvents.push(route.request().postDataJSON());
    await route.fulfill({status: 204});
  });
  await page.route(endpoint, (route) =>
    route.fulfill({status: 200, contentType: 'application/json', body: JSON.stringify({ok: true})}),
  );

  await page.goto('/contact?topic=automation');
  await page.locator('input[name="website"]').evaluate((input) => {
    input.value = 'bot-value';
  });
  await page.getByLabel('Name').fill('Bot');
  await page.getByLabel('Email').fill('bot@example.com');
  await page.getByLabel('What process repeats?').fill('Automated spam');
  await page.getByLabel('Does this workflow involve sensitive or regulated information?').selectOption('No');
  await page.getByRole('checkbox').check();
  await page.getByRole('button', {name: 'Send inquiry'}).click();
  await expect(page.getByRole('status')).toHaveText('Thank you. Your inquiry has been sent.');
  await expect.poll(() => metricEvents.some(({event}) => event === 'inquiry_form_started')).toBe(true);
  expect(metricEvents.some(({event}) => event === 'inquiry_form_submitted')).toBe(false);
});

test('switching topics excludes stale conditional fields from the payload', async ({page}) => {
  let payload;
  await page.route(endpoint, async (route) => {
    payload = route.request().postDataJSON();
    await route.fulfill({status: 200, contentType: 'application/json', body: JSON.stringify({ok: true})});
  });
  await page.goto('/contact?topic=automation');
  await page.getByLabel('What process repeats?').fill('This must not leak');
  await page.getByLabel('What is this about?').selectOption('research');
  await page.getByLabel('Name').fill('Ada');
  await page.getByLabel('Email').fill('ada@example.com');
  await page.getByLabel('What would you like to explore or discuss?').fill('A research question');
  await page.getByRole('checkbox').check();
  await page.getByRole('button', {name: 'Send inquiry'}).click();
  expect(payload.form_type).toBe('research');
  expect(payload.message).toBe('A research question');
  expect(payload).not.toHaveProperty('repeating_process');
});

test('relocation submission contains only the intended conditional payload', async ({page}) => {
  let payload;
  await page.route(endpoint, async (route) => {
    payload = route.request().postDataJSON();
    await route.fulfill({status: 200, contentType: 'application/json', body: JSON.stringify({ok: true})});
  });
  await page.goto('/contact?topic=relocation');
  await page.getByLabel('Name').fill('Ada');
  await page.getByLabel('Email').fill('ada@example.com');
  await page.getByLabel('What would you like help with?').fill('Housing near The Hague around December.');
  await page.getByRole('checkbox').check();
  await page.getByRole('button', {name: 'Send inquiry'}).click();
  await expect(page.getByRole('status')).toHaveText('Thank you. Your inquiry has been sent.');
  expect(payload).toMatchObject({
    schema_version: 2,
    form_type: 'relocation',
    name: 'Ada',
    email: 'ada@example.com',
    topic: 'Relocation planning',
    hardest_part: 'Housing near The Hague around December.',
    privacy_acknowledged: true,
    website: '',
  });
  expect(payload).not.toHaveProperty('repeating_process');
});

test('the form states the relationship boundary before submission', async ({page}) => {
  await page.goto('/contact');
  await expect(page.getByText('Sending an inquiry does not establish a client relationship.')).toBeVisible();
});

test('mocked failure is announced with the email fallback', async ({page}) => {
  await page.route(endpoint, (route) =>
    route.fulfill({status: 503, contentType: 'application/json', body: JSON.stringify({error: 'Please try again.'})}),
  );
  await page.goto('/contact?topic=research');
  await page.getByLabel('Name').fill('Ada');
  await page.getByLabel('Email').fill('ada@example.com');
  await page.getByLabel('What would you like to explore or discuss?').fill('A question');
  await page.getByRole('checkbox').check();
  await page.getByRole('button', {name: 'Send inquiry'}).click();
  await expect(page.getByRole('status')).toContainText('Please try again. You can also email');
  await expect(page.getByRole('status')).toContainText('levi@hekswerk.com');
});

test('/contact.html redirects while preserving query and hash', async ({page}) => {
  await page.goto('/contact.html?topic=relocation#intake');
  await expect(page).toHaveURL(/\/contact\?topic=relocation#intake$/);
  await expect(page.getByLabel('What is this about?')).toHaveValue('relocation');
});
