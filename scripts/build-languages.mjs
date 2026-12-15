import {mkdir, readFile, writeFile} from 'node:fs/promises';
import path from 'node:path';
import {parse, serialize, parseFragment} from 'parse5';
import {
  englishRoutes,
  englishPath,
  isTranslated,
  localizedPath,
  normalizeText,
  translate,
} from '../src/data/language.js';

const inventoryOnly = process.argv.includes('--inventory');
const inventory = {};
const seen = new Set();
const missing = new Set();
const skip = new Set(['script', 'style', 'pre', 'code']);
const attribute = (node, name) => node.attrs?.find((item) => item.name === name)?.value;
function setAttribute(node, name, value) {
  const found = node.attrs?.find((item) => item.name === name);
  if (found) found.value = value;
  else (node.attrs ||= []).push({name, value});
}
function append(parent, html) {
  const fragment = parseFragment(html);
  for (const child of fragment.childNodes) {
    child.parentNode = parent;
    parent.childNodes.push(child);
  }
}
function walk(node, visit) {
  visit(node);
  for (const child of node.childNodes || []) walk(child, visit);
}
function text(value, locale, group) {
  const key = normalizeText(value);
  if (!/[a-zA-Z]/.test(key) || /^https?:\/\//.test(key)) return value;
  if (!seen.has(key)) {
    (inventory[group] ||= []).push(key);
    seen.add(key);
  }
  if (locale === 'nl' && !isTranslated(key)) missing.add(key);
  return translate(value, locale);
}
function href(value, locale, origin) {
  if (value.startsWith('#') || /^(tel:|javascript:)/.test(value)) return value;
  if (value.startsWith('mailto:')) {
    const url = new URL(value);
    const subject = url.searchParams.get('subject');
    if (subject) {
      const translated = text(subject, locale, 'email');
      if (locale === 'nl') url.searchParams.set('subject', translated);
    }
    return url.href;
  }
  const url = new URL(value, origin + '/');
  if (url.origin === 'https://www.hekswerk.com' && englishRoutes.includes(englishPath(url.pathname))) {
    url.pathname = localizedPath(url.pathname, locale);
  } else if (url.origin === 'https://move.hekswerk.com' && ['/', '/nl', '/nl/'].includes(url.pathname)) {
    url.pathname = locale === 'nl' ? '/nl' : '/';
  }
  return url.origin === origin ? `${url.pathname}${url.search}${url.hash}` : url.href;
}
function jsonText(value, locale, group, key = '') {
  if (Array.isArray(value)) return value.map((item) => jsonText(item, locale, group, key));
  if (value && typeof value === 'object')
    return Object.fromEntries(Object.entries(value).map(([name, item]) => [name, jsonText(item, locale, group, name)]));
  if (key === 'inLanguage') return locale === 'nl' ? 'nl-NL' : value;
  return ['name', 'description', 'headline', 'jobTitle'].includes(key) && typeof value === 'string'
    ? text(value, locale, group)
    : value;
}
function transform(html, route, locale, origin, group, noindex = false) {
  const doc = parse(html, {scriptingEnabled: false});
  let head;
  walk(doc, (node) => {
    if (node.tagName === 'head') head = node;
    if (node.tagName === 'html') setAttribute(node, 'lang', locale);
    if (node.nodeName === '#text' && !skip.has(node.parentNode?.tagName)) node.value = text(node.value, locale, group);
    if (node.tagName === 'option' && attribute(node, 'value') === undefined) {
      setAttribute(
        node,
        'value',
        (node.childNodes || [])
          .filter((child) => child.nodeName === '#text')
          .map((child) => child.value)
          .join(''),
      );
    }
    if (node.tagName === 'script' && attribute(node, 'type') === 'application/ld+json') {
      const source = node.childNodes.find((child) => child.nodeName === '#text');
      if (source) source.value = JSON.stringify(jsonText(JSON.parse(source.value), locale, group));
    }
    if (node.tagName === 'astro-island' && locale === 'nl') {
      const props = JSON.parse(attribute(node, 'props') || '{}');
      props.locale = [0, 'nl'];
      setAttribute(node, 'props', JSON.stringify(props));
    }
    const metaName = attribute(node, 'name') || attribute(node, 'property');
    for (const item of node.attrs || []) {
      if (['aria-label', 'alt', 'placeholder', 'title'].includes(item.name))
        item.value = text(item.value, locale, group);
      if (
        item.name === 'content' &&
        ['description', 'og:title', 'og:description', 'twitter:title', 'twitter:description'].includes(metaName)
      )
        item.value = text(item.value, locale, group);
      if (item.name === 'content' && metaName === 'og:url') item.value = origin + localizedPath(route, locale);
      if (item.name === 'href' && attribute(node, 'rel') === 'canonical')
        item.value = origin + localizedPath(route, locale);
      else if (item.name === 'href' && node.tagName === 'a') item.value = href(item.value, locale, origin);
      else if (['src', 'href'].includes(item.name) && /^\.\//.test(item.value))
        item.value = new URL(item.value, origin + '/').pathname;
    }
    if (attribute(node, 'data-language')) {
      const language = attribute(node, 'data-language');
      setAttribute(node, 'href', localizedPath(route, language));
      node.attrs = node.attrs.filter((item) => item.name !== 'aria-current');
      if (language === locale) setAttribute(node, 'aria-current', 'true');
    }
  });
  if (!noindex)
    append(
      head,
      `<link rel="alternate" hreflang="en" href="${origin}${localizedPath(route, 'en')}" /><link rel="alternate" hreflang="nl" href="${origin}${localizedPath(route, 'nl')}" /><link rel="alternate" hreflang="x-default" href="${origin}${localizedPath(route, 'en')}" />`,
    );
  return serialize(doc);
}

for (const route of [...englishRoutes, '/404']) {
  const file = route === '/' ? 'index.html' : route.slice(1) + '.html';
  const source = await readFile(path.join('build', file), 'utf8');
  const en = transform(source, route, 'en', 'https://www.hekswerk.com', route, route === '/404');
  const nl = transform(source, route, 'nl', 'https://www.hekswerk.com', route, route === '/404');
  if (!inventoryOnly) {
    await mkdir(path.dirname(path.join('build/nl', file)), {recursive: true});
    await writeFile(path.join('build', file), en);
    await writeFile(path.join('build/nl', file), nl);
  }
}
const moveSource = await readFile('build-move/index.html', 'utf8');
for (const locale of ['en', 'nl']) {
  const html = transform(moveSource, '/', locale, 'https://move.hekswerk.com', 'relocation');
  if (!inventoryOnly) {
    await mkdir('build-move/nl', {recursive: true});
    await writeFile(locale === 'nl' ? 'build-move/nl/index.html' : 'build-move/index.html', html);
  }
}
await writeFile('/tmp/hekswerk-language-inventory.json', JSON.stringify(inventory, null, 2));
if (inventoryOnly) {
  console.log(
    JSON.stringify(
      Object.fromEntries(
        Object.entries(inventory).map(([group, items]) => [
          group,
          {segments: items.length, words: items.join(' ').split(/\s+/).length},
        ]),
      ),
    ),
  );
} else {
  if (missing.size)
    throw new Error(
      `Missing ${missing.size} Dutch translations. See /tmp/hekswerk-language-inventory.json. First: ${[...missing].slice(0, 5).join(' | ')}`,
    );
  const original = await readFile('build/_redirects', 'utf8');
  const localized = original
    .split('\n')
    .filter((line) => line.startsWith('/'))
    .map((line) => {
      const [from, to, status] = line.split(/\s+/);
      return `/nl${from} ${localizedPath(to, 'nl')} ${status}`;
    });
  await writeFile('build/_redirects', original + '\n# Dutch compatibility routes\n' + localized.join('\n') + '\n');
  const sitemap = await readFile('build/sitemap-0.xml', 'utf8');
  await writeFile(
    'build/sitemap-0.xml',
    sitemap.replace(
      '</urlset>',
      englishRoutes
        .map(
          (route) =>
            `<url><loc>https://www.hekswerk.com${localizedPath(route, 'nl')}</loc><changefreq>weekly</changefreq><priority>0.5</priority></url>`,
        )
        .join('') + '</urlset>',
    ),
  );
  console.log(
    `Built complete English and Dutch pages for ${englishRoutes.length} main-site routes, the error page and relocation site.`,
  );
}
