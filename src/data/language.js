import dutch from './nl.js';

export const englishRoutes = [
  '/',
  '/tech-help',
  '/work',
  '/work/brief',
  '/relocation',
  '/research',
  '/about',
  '/contact',
  '/privacy',
  '/pocket-note',
];
export const normalizeText = (text) => text.replace(/\s+/g, ' ').trim();
export function translate(text, locale = 'en') {
  if (locale !== 'nl' || typeof text !== 'string') return text;
  const key = normalizeText(text);
  if (!Object.hasOwn(dutch, key)) return text;
  return text.replace(/\S[\s\S]*\S|\S/, () => dutch[key]);
}
export function englishPath(pathname) {
  return pathname === '/nl' || pathname === '/nl/'
    ? '/'
    : pathname.replace(/^\/nl(?=\/)/, '').replace(/\/$/, '') || '/';
}
export function localizedPath(pathname, locale = 'en') {
  const plain = englishPath(pathname);
  return locale === 'nl' ? `/nl${plain === '/' ? '' : plain}` : plain;
}
export function localizedHref(href, locale = 'en') {
  if (typeof href !== 'string' || !href.startsWith('/') || href.startsWith('//')) return href;
  const url = new URL(href, 'https://www.hekswerk.com');
  if (!englishRoutes.includes(englishPath(url.pathname))) return href;
  return `${localizedPath(url.pathname, locale)}${url.search}${url.hash}`;
}
export const isTranslated = (text) => Object.hasOwn(dutch, normalizeText(text));
