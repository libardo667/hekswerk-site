import {createHash} from 'node:crypto';
import {readdirSync, readFileSync, statSync} from 'node:fs';
import path from 'node:path';
import {englishPath, localizedPath, translate} from '../src/data/language.js';

const buildRoot = path.resolve(process.cwd(), 'build');
const siteUrl = 'https://www.hekswerk.com';
const socialImage = `${siteUrl}/img/hekswerk-social-card.png`;
const routes = [
  {
    route: '/',
    file: 'index.html',
    title: 'Does it really do what it says? | Hekswerk',
    description:
      'You built something with AI and people are going to rely on it. Name the one promise it has to keep, and I’ll try to prove that it doesn’t. Free, with a report in plain language.',
  },
  {
    route: '/tech-help',
    file: 'tech-help.html',
    title: 'Local tech help in The Hague | Hekswerk',
    description:
      'Friendly tech help for small businesses in The Hague. Troubleshooting, website problems and help with suppliers. First session: €95 plus VAT for up to one hour.',
  },
  {
    route: '/work',
    file: 'work.html',
    title: 'Workflow automation | Hekswerk',
    description:
      'Workflow automation in systems your team controls. Most Operations Automation Sprints start at €5,500 (excl. VAT).',
  },
  {
    route: '/relocation',
    file: 'relocation.html',
    title: 'Relocation planning | Hekswerk',
    description:
      'Practical international relocation planning and coordination, currently offered as a free four-week pilot.',
  },
  {
    route: '/work/brief',
    file: 'work/brief.html',
    title: 'Referral brief | Hekswerk',
    description: 'A one-page brief for the Hekswerk Operations Automation Sprint.',
  },
  {
    route: '/research',
    file: 'research.html',
    title: 'Engineering and research | Hekswerk',
    description:
      "Hekswerk's independent engineering and open research, including EvoGen, Kenshi Agent Environment, and WorldWeaver.",
  },
  {
    route: '/about',
    file: 'about.html',
    title: 'About | Hekswerk',
    description:
      'I’m Levi Banks. I live in The Hague, and I test whether things people built with AI do what they promise. This is who I am, what I’ve done, and what I haven’t done yet.',
  },
  {
    route: '/contact',
    file: 'contact.html',
    title: 'Contact | Hekswerk',
    description:
      'Tell me about something you built with AI, or ask about local tech help in The Hague, workflow automation, relocation planning or research.',
  },
  {
    route: '/privacy',
    file: 'privacy.html',
    title: 'Privacy | Hekswerk',
    description: 'Plain-language privacy and data-handling information for the Hekswerk website and contact form.',
  },
  {
    route: '/pocket-note',
    file: 'pocket-note.html',
    title: 'The note that left the pocket | Hekswerk',
    description:
      'How a privacy promise broke in one of my own projects, who caught it, what changed, and a small copy of the mistake that you can try.',
  },
];

routes.push(
  ...routes.map((entry) => ({
    ...entry,
    route: localizedPath(entry.route, 'nl'),
    file: `nl/${entry.file}`,
    title: translate(entry.title, 'nl'),
    description: translate(entry.description, 'nl'),
  })),
);

const retiredRoutes = [
  '/ledger-review',
  '/ledger-review/privacy',
  '/ledger-review/terms',
  '/ledger-review/connect',
  '/ledger-review/disconnected',
  '/work/selected-work',
];

const failures = [];
const fail = (message) => failures.push(message);
const decode = (value) =>
  value.replaceAll('&amp;', '&').replaceAll('&quot;', '"').replaceAll('&#x27;', "'").replaceAll('&#39;', "'");
const textFromHtml = (html) =>
  decode(
    html
      .replace(/<[^>]+>/g, ' ')
      .replace(/\s+/g, ' ')
      .trim(),
  );

function expectIncludes(html, value, label) {
  if (!html.includes(value)) fail(label);
}

// Prose only: script and style CONTENTS are dropped before tags are stripped. textFromHtml
// removes the tags but keeps whatever sat between them, so bundled runtime code (Astro's
// handleHydrationError, form submit handlers) would otherwise trip word-level checks.
const proseFromHtml = (html) =>
  textFromHtml(
    html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, ' ').replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, ' '),
  );

function expectExcludes(prose, pattern, label) {
  const match = prose.match(pattern);
  if (match) fail(`${label}: found "${match[0].trim()}"`);
}

function htmlForRoute(route) {
  const entry = routes.find((candidate) => candidate.route === route);
  if (!entry) return null;
  return readFileSync(path.join(buildRoot, entry.file), 'utf8');
}

function routeFile(pathname) {
  if (pathname === '/') return path.join(buildRoot, 'index.html');
  const relative = pathname.replace(/^\//, '');
  const htmlFile = path.join(buildRoot, `${relative}.html`);
  const indexFile = path.join(buildRoot, relative, 'index.html');
  if (statSafe(htmlFile)) return htmlFile;
  if (statSafe(indexFile)) return indexFile;
  return null;
}

function statSafe(file) {
  try {
    return statSync(file).isFile();
  } catch {
    return false;
  }
}

function filesBelow(directory) {
  return readdirSync(directory, {withFileTypes: true}).flatMap((entry) => {
    const file = path.join(directory, entry.name);
    return entry.isDirectory() ? filesBelow(file) : [file];
  });
}

function extractJsonLd(html, file) {
  const blocks = [...html.matchAll(/<script[^>]*type=["']application\/ld\+json["'][^>]*>(.*?)<\/script>/g)].map(
    (match) => match[1],
  );
  return blocks.flatMap((block, index) => {
    try {
      return [JSON.parse(block)];
    } catch (error) {
      fail(`${file}: JSON-LD block ${index + 1} is invalid: ${error.message}`);
      return [];
    }
  });
}

for (const entry of routes) {
  const file = path.join(buildRoot, entry.file);
  if (!statSafe(file)) {
    fail(`${entry.route}: missing ${entry.file}`);
    continue;
  }
  const html = readFileSync(file, 'utf8');
  const canonical = `${siteUrl}${entry.route}`;
  if (!html.toLowerCase().includes('<!doctype html>')) fail(`${entry.route}: malformed document`);
  expectIncludes(html, `<title>${entry.title}</title>`, `${entry.route}: title`);
  expectIncludes(html, `name="description" content="${entry.description}"`, `${entry.route}: description`);
  expectIncludes(html, `rel="canonical" href="${canonical}"`, `${entry.route}: canonical`);
  expectIncludes(html, `property="og:url" content="${canonical}"`, `${entry.route}: Open Graph URL`);
  expectIncludes(html, `property="og:title" content="${entry.title}"`, `${entry.route}: Open Graph title`);
  expectIncludes(
    html,
    `property="og:description" content="${entry.description}"`,
    `${entry.route}: Open Graph description`,
  );
  expectIncludes(html, `property="og:image" content="${socialImage}"`, `${entry.route}: Open Graph image`);
  expectIncludes(html, `name="twitter:image" content="${socialImage}"`, `${entry.route}: Twitter image`);
  expectIncludes(html, 'name="twitter:card" content="summary_large_image"', `${entry.route}: Twitter card`);
  expectIncludes(html, 'name="referrer" content="strict-origin-when-cross-origin"', `${entry.route}: referrer policy`);
  if (/data-cf-beacon|cloudflareinsights\.com/.test(html)) fail(`${entry.route}: third-party analytics remains`);

  const jsonLd = extractJsonLd(html, entry.file);
  const graph = jsonLd.find((block) => Array.isArray(block['@graph']));
  if (!graph?.['@graph'].some((item) => item['@type'] === 'Organization' && item.name === 'Hekswerk')) {
    fail(`${entry.route}: Organization JSON-LD`);
  }
  if (!graph?.['@graph'].some((item) => item['@type'] === 'WebSite' && item.name === 'Hekswerk')) {
    fail(`${entry.route}: WebSite JSON-LD`);
  }
  if (entry.route === '/about' && !jsonLd.some((item) => item['@type'] === 'Person' && item.name === 'Levi Banks')) {
    fail('/about: Person JSON-LD');
  }
  if (
    entry.route === '/work' &&
    !jsonLd.some((item) => item['@type'] === 'Service' && item.name === 'Operations Automation Sprint')
  ) {
    fail('/work: Service JSON-LD');
  }
}

const notFoundHtml = readFileSync(path.join(buildRoot, '404.html'), 'utf8');
expectIncludes(notFoundHtml, '<title>Page not found | Hekswerk</title>', '404: title');
expectIncludes(notFoundHtml, 'name="robots" content="noindex"', '404: noindex');
expectIncludes(notFoundHtml, 'There is nothing at this address.', '404: public explanation');
if (notFoundHtml.includes('rel="canonical"')) fail('404: canonical URL must be absent');
if (/data-cf-beacon|cloudflareinsights\.com/.test(notFoundHtml)) fail('404: third-party analytics remains');

const builtFiles = filesBelow(buildRoot);
for (const file of builtFiles.filter((candidate) => ['.html', '.css', '.js'].includes(path.extname(candidate)))) {
  const contents = readFileSync(file, 'utf8');
  if (/fonts\.(?:googleapis|gstatic)\.com/.test(contents)) {
    fail(`${path.relative(buildRoot, file)}: remote Google Fonts reference remains`);
  }
  if (/data-cf-beacon|cloudflareinsights\.com|sessionStorage|localStorage/.test(contents)) {
    fail(`${path.relative(buildRoot, file)}: unapproved third-party tracking or browser storage remains`);
  }
}
if (builtFiles.filter((file) => path.extname(file) === '.woff2').length === 0) fail('locally bundled WOFF2 fonts');
const builtCss = builtFiles
  .filter((file) => path.extname(file) === '.css')
  .map((file) => readFileSync(file, 'utf8'))
  .join('\n');
expectIncludes(builtCss, 'Outfit Variable', 'compiled CSS: local Outfit family');
expectIncludes(builtCss, 'Fraunces Variable', 'compiled CSS: local Fraunces family');
if (!statSafe(path.join(buildRoot, 'fonts/OFL-1.1.txt'))) fail('bundled font license');

const privacyHtml = htmlForRoute('/privacy');
for (const phrase of [
  'Who is responsible',
  'What the contact form collects',
  'Cloudflare Worker',
  'Network Error Logging',
  'Resend',
  'Proton Mail',
  'not end-to-end encrypted',
  'Your data-protection rights',
  'No automated decision about your inquiry',
  'does not by itself establish a client relationship',
  'seven bounded conversion events',
  'Workers Analytics Engine for three months',
  'never receives a name, email address',
]) {
  expectIncludes(privacyHtml, phrase, `/privacy: ${phrase}`);
}
const workHtml = htmlForRoute('/work');
const briefHtml = htmlForRoute('/work/brief');
const homeHtml = htmlForRoute('/');
const researchHtml = htmlForRoute('/research');
for (const phrase of [
  'Do not send passwords',
  'narrowly scoped credentials',
  'revoked or transferred at handoff',
  'Hekswerk does not certify EU AI Act or privacy compliance',
]) {
  expectIncludes(workHtml, phrase, `/work data handling: ${phrase}`);
}

const homeText = textFromHtml(homeHtml);
const workText = textFromHtml(workHtml);
for (const phrase of [
  'Does it really do what it says?',
  'Why does that matter?',
  'I haven’t reviewed anybody else’s project yet.',
  'I can’t take paid work until I’m registered',
]) {
  expectIncludes(homeText, phrase, `/: review offer and its limits: ${phrase}`);
}
for (const phrase of [
  '€5,500',
  '€750',
  '€11,000+',
  'Sending an initial inquiry is free.',
  'credited in full toward an accepted build',
]) {
  expectIncludes(workText, phrase, `/work pricing: ${phrase}`);
}
const briefText = textFromHtml(briefHtml);
for (const phrase of [
  'I turn one repetitive internal workflow into a tested automation',
  'Route new inquiries',
  'Reconcile documents',
  'Build recurring reports',
  'Repair brittle automations',
  'What the sprint contains',
  'Most Operations Automation Sprints start here.',
  'Your accounts, credentials, data, documentation, and resulting system stay yours.',
  'Paid employer work, not a Hekswerk client result.',
  'www.hekswerk.com/contact',
]) {
  expectIncludes(briefText, phrase, `/work/brief: ${phrase}`);
}
if ((briefHtml.match(/class="brief-example"/g) || []).length !== 4) {
  fail('/work/brief: expected exactly four recognizable workflow examples');
}
expectIncludes(homeHtml, 'href="/contact?topic=review"', '/: primary review inquiry route');
expectIncludes(workHtml, 'href="/contact?topic=automation"', '/work: primary automation inquiry route');
expectIncludes(
  researchHtml,
  'href="https://github.com/libardo667/worldweaver/blob/43eae31093ac941bc3335d6ab95d3b38409942ea/docs/index.md"',
  '/research: pinned WorldWeaver documentation',
);

const publicHtml = routes.map(({route}) => htmlForRoute(route)).join('\n');
for (const retiredPricingFragment of [
  `$${'1,500'}`,
  `$${'2,500'}`,
  ['founding', 'client'].join('-'),
  ['qualifying', 'founding', 'client'].join(' '),
]) {
  if (publicHtml.toLowerCase().includes(retiredPricingFragment.toLowerCase())) {
    fail(`built public site: retired pricing language remains: ${retiredPricingFragment}`);
  }
}
for (const {route} of routes.filter(({route}) => !['/', '/work', '/work/brief'].includes(route))) {
  if (!['/', '/work', '/work/brief'].includes(englishPath(route)) && htmlForRoute(route).includes('€750'))
    fail(`${route}: €750 appears outside paid Workflow Scoping`);
}

// --------------------------------------------------------------------------------------
// Forbidden public claims
//
// Authority: docs/PUBLIC_CLAIMS_LEDGER.md, and section 9 of the consolidated business plan
// in the hekswerk-grimoire repo. Prose in this repo is the thing shipped; a rule written
// only in a document is a rule nobody enforces at 2am.
//
// Matched against PROSE, and phrase-level rather than word-level. Bare words produce false
// positives on correct copy: "guaranteed" appears legitimately in the not-a-fit list
// ("Work that requires ... a guaranteed business result"), and a check that cries wolf is
// a check somebody disables.
// --------------------------------------------------------------------------------------

const forbiddenEverywhere = [
  // Naming a model or provider. METHOD-01 in the claims ledger deliberately says "AI coding
  // agents" without naming one; changing that needs a ledger decision, not a copy edit.
  [/\b(?:gemini|openrouter|ollama|chatgpt|gpt-[0-9]|deepseek)\b/i, 'names an AI model or provider'],
  // Grimoire access is installation-wide. Per-book privacy does not exist and is not promised.
  [/\bper-book\s+(?:privacy|access|isolation)\b/i, 'claims Grimoire per-book privacy'],
  // Outcome guarantees. Negations such as "cannot guarantee" and "a guaranteed business
  // result" (in the not-a-fit list) must keep passing.
  [/\b(?:we|i)\s+guarantee\b/i, 'guarantees an outcome'],
  [/\bguaranteed\s+(?:results?|outcomes?|approval|savings|delivery)\b/i, 'guarantees an outcome'],
  // Compliance certification. "Hekswerk does not certify EU AI Act or privacy compliance"
  // must keep passing.
  [/\b(?:we|i|hekswerk)\s+certif(?:y|ies)\b/i, 'claims to certify compliance'],
  // Invented commercial framing, per docs/CONTRACT_WORK_RELAUNCH.md.
  [/\b(?:limited\s+slots?|only\s+\d+\s+slots?|act\s+now|book\s+today)\b/i, 'uses urgency or scarcity language'],
];

// Direct action on a client's behalf. LEGITIMATE on /work: the sprint really does build and
// deploy into client systems. FORBIDDEN on the household relocation service, where Hekswerk
// plans, researches, screens, explains, introduces with consent, routes, and coordinates —
// and does not act as the client. A proposed "DAFT Programme" breached this on 2026-09-09
// by promising "KVK/registration sequencing"; this check exists so the next draft cannot.
// These are matched SENTENCE BY SENTENCE, and a sentence that negates the phrase passes.
// The correct relocation copy says "Hekswerk does not submit forms on your behalf" — the
// boundary being stated, which is exactly what we want on the page. A rule that fired on
// its own boundary statement would be worse than no rule.
const forbiddenDirectAction = [
  [/\b(?:i|we)\s+(?:will\s+)?(?:arrange|register|file|submit|open)\s+your\b/i, 'implies direct action for the client'],
  [/\b(?:registration|appointment|account)\s+sequencing\b/i, 'implies direct action for the client'],
  [/\bon\s+your\s+behalf\b/i, 'implies acting on the client behalf'],
  [
    /\b(?:set\s+up|open)\s+(?:your|the)\s+(?:bank\s+account|kvk|business\s+registration)\b/i,
    'implies direct action for the client',
  ],
];

const negation = /\b(?:does not|do not|doesn't|don't|cannot|can't|never|without|not)\b/i;

// The unit matters. Rendered prose splits cleanly into sentences. A JSX source file does
// not: it has almost no ". " sequences, so the whole file collapses into a single "sentence"
// which will almost always contain some negation somewhere, and the check silently passes
// everything. Source is therefore split by line. This was a live bug on 2026-09-09 - the
// draft scan reported clean while forbidden claims sat in the file.
function expectExcludesUnlessNegated(text, pattern, label, unit = 'prose') {
  const chunks = unit === 'source' ? text.split(/\r?\n/) : text.split(/(?<=[.!?])\s+/);
  for (const chunk of chunks) {
    const match = chunk.match(pattern);
    if (match && !negation.test(chunk)) {
      fail(`${label}: found "${match[0].trim()}" in "${chunk.trim().slice(0, 120)}"`);
      return;
    }
  }
}

const forbiddenByRoute = {
  '/relocation': forbiddenDirectAction,
  // '/relocation/brief': forbiddenDirectAction,  // enable with the draft in src/pages/relocation/
};

for (const {route} of routes) {
  const prose = proseFromHtml(htmlForRoute(route));
  for (const [pattern, why] of forbiddenEverywhere) {
    expectExcludes(prose, pattern, `${route}: ${why}`);
  }
  for (const [pattern, why] of forbiddenByRoute[englishPath(route)] ?? []) {
    expectExcludesUnlessNegated(prose, pattern, `${route}: ${why}`);
  }
}

// Unrouted drafts under src/pages are not built, so the route loop above never sees them.
// Scan their source anyway: a forbidden claim should surface while drafting, not on the day
// the page ships. Comments are stripped first — this file's own rules, and the drafts' own
// warning headers, legitimately name the phrases they forbid.
const draftSources = ['src/pages/relocation/brief.jsx'];
for (const relative of draftSources) {
  const file = path.resolve(process.cwd(), relative);
  if (!statSafe(file)) continue;
  const source = readFileSync(file, 'utf8')
    .replace(/\/\*[\s\S]*?\*\//g, ' ')
    .replace(/^\s*\/\/.*$/gm, ' ');
  for (const [pattern, why] of [...forbiddenEverywhere, ...forbiddenDirectAction]) {
    expectExcludesUnlessNegated(source, pattern, `${relative} (unrouted draft): ${why}`, 'source');
  }
}

// Disclaimers that must be present wherever an offer is described. These are the sentences
// that keep the offer pages honest; losing one silently is the failure this guards against.
const requiredDisclaimers = [
  [
    '/work',
    'They are not claims that each project has already been delivered for a Hekswerk client.',
    'representative-projects disclaimer',
  ],
  ['/work', 'The sprint ends', 'engagement-ends boundary'],
  ['/work', 'Hekswerk does not certify EU AI Act or privacy compliance', 'EU AI Act boundary'],
  ['/relocation', 'Hekswerk does not submit forms on your behalf', 'relocation non-representation boundary'],
];
for (const [route, phrase, label] of requiredDisclaimers) {
  const html = htmlForRoute(route);
  if (!html) continue;
  expectIncludes(proseFromHtml(html), phrase, `${route}: missing ${label}`);
}

const image = readFileSync(path.join(buildRoot, 'img/hekswerk-social-card.png'));
if (image.toString('ascii', 1, 4) !== 'PNG' || image.readUInt32BE(16) !== 1200 || image.readUInt32BE(20) !== 630) {
  fail('social image must be a 1200x630 PNG');
}

// Phone photos can carry the place they were taken, or show something private. So a published picture may hold only
// the parts needed to draw it, with nothing after its end, and it must be the exact file somebody looked at.
// After changing a picture, look at it enlarged and only then update its fingerprint here.
const drawingParts = {
  webp: ['VP8 ', 'VP8L', 'VP8X', 'ALPH'],
  png: ['IHDR', 'PLTE', 'tRNS', 'gAMA', 'cHRM', 'sRGB', 'pHYs', 'IDAT', 'IEND'],
};
const approvedPictures = {
  'img/crocheted-sweater.webp': '01c4726b5d4b6315472bb311912ca21bfd8296b4e718819e28bd0e146bf3eb6c',
  'img/hekswerk-social-card.png': 'eb08a99d86e46d60077e5dfbf5e37f842c1529fd18d0fade37f7c07cff3547eb',
  'img/levi-and-pinto.webp': '8e7f97774f6976c5494560ef44dba77b00dd1d3da0b94394085a980ee24cafa3',
  'img/levi-the-hague.webp': 'b9b5e6c5e5d80204454014ff38daf97af059960c8124483a2161436ae24e4f03',
};
for (const file of readdirSync(buildRoot, {recursive: true})) {
  const type = path.extname(file).slice(1).toLowerCase();
  if (['jpg', 'jpeg', 'heic', 'heif', 'avif', 'gif', 'tif', 'tiff', 'bmp', 'ico'].includes(type)) {
    fail(`${file}: publish pictures as WebP or PNG, which are checked for hidden data`);
  }
  if (type === 'svg' && /data:|<image\b/i.test(readFileSync(path.join(buildRoot, file), 'utf8'))) {
    fail(`${file}: has another picture inside it, which is not checked for hidden data`);
  }
  if (!drawingParts[type]) continue;
  const picture = readFileSync(path.join(buildRoot, file));
  const png = type === 'png';
  const signature = png ? picture.toString('latin1', 1, 4) : picture.toString('latin1', 8, 12);
  if (signature !== (png ? 'PNG' : 'WEBP')) {
    fail(`${file}: not a ${type} file`);
    continue;
  }
  const end = png ? picture.length : 8 + picture.readUInt32LE(4);
  let at = png ? 8 : 12;
  for (let name = ''; at + 8 <= end && name !== 'IEND';) {
    name = png ? picture.toString('latin1', at + 4, at + 8) : picture.toString('latin1', at, at + 4);
    const size = png ? picture.readUInt32BE(at) : picture.readUInt32LE(at + 4);
    if (!drawingParts[type].includes(name)) fail(`${file}: carries hidden ${JSON.stringify(name)} data`);
    at += png ? 12 + size : 8 + size + (size % 2);
  }
  if (at !== picture.length) fail(`${file}: has data after the end of the picture`);
  if (createHash('sha256').update(picture).digest('hex') !== approvedPictures[file.replaceAll('\\', '/')]) {
    fail(`${file}: is not the approved picture; look at it enlarged, then update its fingerprint`);
  }
}

for (const retiredPagesFile of ['CNAME', '.nojekyll', '.assetsignore']) {
  if (statSafe(path.join(buildRoot, retiredPagesFile))) {
    fail(`retired GitHub Pages artifact remains: ${retiredPagesFile}`);
  }
}
const headers = readFileSync(path.join(buildRoot, '_headers'), 'utf8');
if (/cloudflareinsights\.com/.test(headers)) fail('_headers: retired third-party analytics origin remains');
for (const value of [
  'Content-Security-Policy:',
  'Cache-Control: public, max-age=0, must-revalidate, no-transform',
  'X-Content-Type-Options: nosniff',
  'X-Frame-Options: DENY',
  'Strict-Transport-Security: max-age=31536000',
  'https://:worker.levi-020.workers.dev/*',
  'X-Robots-Tag: noindex, nofollow',
  '/_astro/*',
  'Cache-Control: public, max-age=31536000, immutable, no-transform',
]) {
  expectIncludes(headers, value, `_headers: ${value}`);
}
const redirects = readFileSync(path.join(buildRoot, '_redirects'), 'utf8');
expectIncludes(redirects, '/contact.html /contact 301', '_redirects: contact compatibility');
expectIncludes(redirects, '/index.html / 301', '_redirects: index canonicalization');
expectIncludes(redirects, '/work/selected-work /about#background 301', '_redirects: retired selected-work redirect');
const expectedRobots = `User-agent: *\nAllow: /\n\nSitemap: ${siteUrl}/sitemap-index.xml\n`;
if (readFileSync(path.join(buildRoot, 'robots.txt'), 'utf8') !== expectedRobots) fail('robots.txt');
const sitemapIndex = readFileSync(path.join(buildRoot, 'sitemap-index.xml'), 'utf8');
expectIncludes(sitemapIndex, `${siteUrl}/sitemap-0.xml`, 'sitemap index');
const sitemap = readFileSync(path.join(buildRoot, 'sitemap-0.xml'), 'utf8');
for (const {route} of routes) {
  const location = route === '/' ? siteUrl : `${siteUrl}${route}`;
  expectIncludes(sitemap, `<loc>${location}</loc>`, `sitemap: ${route}`);
}
for (const route of retiredRoutes) {
  if (routeFile(route)) fail(`${route}: retired route output remains`);
  if (sitemap.includes(`<loc>${siteUrl}${route}</loc>`)) fail(`sitemap: retired route remains: ${route}`);
}
if (/\/worldweaver(?:<|\/)/.test(sitemap)) fail('sitemap: retired WorldWeaver route remains');

const builtWorldweaver = readdirSync(buildRoot).filter((name) => name.toLowerCase().startsWith('worldweaver'));
if (builtWorldweaver.length > 0) fail(`retired WorldWeaver output remains: ${builtWorldweaver.join(', ')}`);

for (const entry of routes) {
  const sourceHtml = htmlForRoute(entry.route);
  for (const match of sourceHtml.matchAll(/<a\b[^>]*\bhref=(?:"([^"]*)"|'([^']*)'|([^\s>]+))/g)) {
    const href = decode(match[1] || match[2] || match[3] || '');
    if (!href || /^(?:https?:|mailto:|tel:|javascript:)/.test(href)) continue;
    const resolved = new URL(href, `${siteUrl}${entry.route}`);
    const targetFile = routeFile(resolved.pathname);
    if (!targetFile) {
      fail(`${entry.route}: broken internal link ${href}`);
      continue;
    }
    if (resolved.hash) {
      const id = decodeURIComponent(resolved.hash.slice(1));
      const targetHtml = readFileSync(targetFile, 'utf8');
      const escaped = id.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      if (!new RegExp(`(?:id|name)=(?:"${escaped}"|'${escaped}'|${escaped}(?:[\\s>]))`).test(targetHtml)) {
        fail(`${entry.route}: missing anchor ${href}`);
      }
    }
  }
}

const sourceExtensions = new Set(['.css', '.html', '.js', '.jsx', '.mjs', '.svg']);
function scanPublicSource(directory) {
  for (const entry of readdirSync(directory, {withFileTypes: true})) {
    const file = path.join(directory, entry.name);
    if (entry.isDirectory()) scanPublicSource(file);
    else if (sourceExtensions.has(path.extname(file)) && readFileSync(file, 'utf8').includes('—')) {
      fail(`${path.relative(process.cwd(), file)}: em dash in public source`);
    }
  }
}
scanPublicSource(path.resolve(process.cwd(), 'src'));
scanPublicSource(path.resolve(process.cwd(), 'site'));
scanPublicSource(path.resolve(process.cwd(), 'static'));
if (readFileSync(path.resolve(process.cwd(), 'astro.config.mjs'), 'utf8').includes('—')) {
  fail('astro.config.mjs: em dash in public source');
}
const packageManifest = readFileSync(path.resolve(process.cwd(), 'package.json'), 'utf8');
if (packageManifest.toLowerCase().includes('docusaurus')) {
  fail('package.json: retired Docusaurus dependency or command remains');
}
expectIncludes(
  packageManifest,
  '"metrics:weekly": "node --env-file-if-exists=.env scripts/weekly-metrics.mjs"',
  'package.json: local weekly metrics command',
);
expectIncludes(
  packageManifest,
  '"metrics:weekly:save": "bash scripts/save-weekly-metrics.sh"',
  'package.json: private weekly metrics capture command',
);
const gitignore = readFileSync(path.resolve(process.cwd(), '.gitignore'), 'utf8');
for (const value of ['.env\n', '.env.*\n', '!.env.example\n', '.metrics-reports/\n']) {
  expectIncludes(gitignore, value, `.gitignore: ${value.trim()}`);
}
if (!statSafe(path.resolve(process.cwd(), '.env.example'))) fail('local metrics environment template');
for (const scheduledMetricsFile of ['scripts/save-weekly-metrics.sh', 'scripts/install-windows-metrics-task.ps1']) {
  if (!statSafe(path.resolve(process.cwd(), scheduledMetricsFile)))
    fail(`scheduled metrics helper: ${scheduledMetricsFile}`);
}
const savedMetricsSource = readFileSync(path.resolve(process.cwd(), 'scripts/save-weekly-metrics.sh'), 'utf8');
for (const value of ['umask 077', '.metrics-reports', 'npm run --silent metrics:weekly', 'chmod 600']) {
  expectIncludes(savedMetricsSource, value, `private metrics capture: ${value}`);
}
const taskInstallerSource = readFileSync(
  path.resolve(process.cwd(), 'scripts/install-windows-metrics-task.ps1'),
  'utf8',
);
for (const value of [
  'Hekswerk Weekly Metrics',
  'Ubuntu-22.04',
  'Monday',
  '09:00',
  'StartWhenAvailable',
  'AllowStartIfOnBatteries',
  'DontStopIfGoingOnBatteries',
  'run-weekly-metrics.ps1',
]) {
  expectIncludes(taskInstallerSource, value, `Windows metrics task installer: ${value}`);
}
const siteWorkerConfig = readFileSync(path.resolve(process.cwd(), 'workers/site/wrangler.jsonc'), 'utf8');
for (const value of [
  '"name": "hekswerk-site-release"',
  '"main": "./worker.js"',
  '"directory": "../../build"',
  '"binding": "ASSETS"',
  '"run_worker_first": ["/_metrics", "/nl/*"]',
  '"binding": "METRICS"',
  '"dataset": "hekswerk_conversion_metrics"',
  '"html_handling": "drop-trailing-slash"',
  '"not_found_handling": "404-page"',
  '"pattern": "www.hekswerk.com"',
  '"custom_domain": true',
]) {
  expectIncludes(siteWorkerConfig, value, `site Worker configuration: ${value}`);
}
if (/account_id|api_token/i.test(siteWorkerConfig)) fail('site Worker configuration: account identifier or token key');

const siteWorkerSource = readFileSync(path.resolve(process.cwd(), 'workers/site/worker.js'), 'utf8');
for (const value of [
  "url.pathname !== '/_metrics'",
  'env.ASSETS.fetch(request)',
  'env.METRICS.writeDataPoint',
  "'tech_help_view'",
  "'work_view'",
  "'relocation_view'",
  "'contact_cta_click'",
  "'inquiry_form_started'",
  "'inquiry_form_submitted'",
]) {
  expectIncludes(siteWorkerSource, value, `site metric Worker: ${value}`);
}
for (const forbidden of ['payload.name', 'payload.email', 'payload.message', 'payload.organization']) {
  if (siteWorkerSource.includes(forbidden)) fail(`site metric Worker: forbidden analytics field ${forbidden}`);
}

if (failures.length > 0) {
  console.error(`Built-site check failed with ${failures.length} issue(s):`);
  for (const failure of failures) console.error(`- ${failure}`);
  process.exitCode = 1;
} else {
  console.log(
    `Built-site check passed for ${routes.length} routes: metadata, JSON-LD, links, anchors, local fonts, privacy and metric boundaries, social image, deployment files, prose, and retired routes.`,
  );
}
