import {createReadStream, existsSync, readFileSync, statSync} from 'node:fs';
import {createServer} from 'node:http';
import path from 'node:path';

const buildRoot = path.resolve(process.cwd(), process.env.SITE_BUILD_ROOT || 'build');
const port = Number(process.env.PORT || 4173);
const redirects = existsSync(path.join(buildRoot, '_redirects'))
  ? readFileSync(path.join(buildRoot, '_redirects'), 'utf8')
      .split('\n')
      .map((line) => line.trim())
      .filter((line) => line && !line.startsWith('#'))
      .map((line) => {
        const [from, to, status] = line.split(/\s+/);
        return {from, to, status: Number(status)};
      })
  : [];
const contentTypes = {
  '.css': 'text/css; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.txt': 'text/plain; charset=utf-8',
  '.woff2': 'font/woff2',
  '.xml': 'application/xml; charset=utf-8',
};
const securityHeaders = {
  'Cache-Control': 'public, max-age=0, must-revalidate, no-transform',
  'Content-Security-Policy':
    "default-src 'self'; base-uri 'self'; connect-src 'self' https://hekswerk-intake.levi-020.workers.dev; font-src 'self'; form-action 'none'; frame-ancestors 'none'; img-src 'self' data:; object-src 'none'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; upgrade-insecure-requests",
  'Cross-Origin-Opener-Policy': 'same-origin',
  'Permissions-Policy': 'camera=(), geolocation=(), microphone=(), payment=(), usb=()',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
};

function resolveRequest(pathname) {
  const decoded = decodeURIComponent(pathname);
  const relative = decoded === '/' ? 'index.html' : decoded.replace(/^\//, '');
  const candidates = path.extname(relative) ? [relative] : [`${relative}.html`, path.join(relative, 'index.html')];

  for (const candidate of candidates) {
    const absolute = path.resolve(buildRoot, candidate);
    if (!absolute.startsWith(`${buildRoot}${path.sep}`) || !existsSync(absolute)) continue;
    if (statSync(absolute).isFile()) return absolute;
  }
  return null;
}

createServer((request, response) => {
  const url = new URL(request.url, `http://${request.headers.host || '127.0.0.1'}`);
  const pathname = url.pathname;
  const redirect = redirects.find(({from}) =>
    from.endsWith('/*') ? pathname.startsWith(from.slice(0, -1)) : pathname === from,
  );
  if (redirect) {
    const splat = redirect.from.endsWith('/*') ? pathname.slice(redirect.from.length - 1) : '';
    const destination = new URL(redirect.to.replace(':splat', splat), url);
    if (!destination.search) destination.search = url.search;
    const location =
      destination.origin === url.origin
        ? `${destination.pathname}${destination.search}${destination.hash}`
        : destination.href;
    response.writeHead(redirect.status, {...securityHeaders, Location: location});
    response.end();
    return;
  }
  const file = resolveRequest(pathname);
  if (!file) {
    const fallback = path.join(buildRoot, pathname.startsWith('/nl/') ? 'nl/404.html' : '404.html');
    response.writeHead(404, {...securityHeaders, 'Content-Type': 'text/html; charset=utf-8'});
    if (existsSync(fallback)) createReadStream(fallback).pipe(response);
    else response.end('Not found');
    return;
  }

  response.writeHead(200, {
    ...securityHeaders,
    ...(file.includes(`${path.sep}_astro${path.sep}`)
      ? {'Cache-Control': 'public, max-age=31536000, immutable, no-transform'}
      : {}),
    'Content-Type': contentTypes[path.extname(file)] || 'application/octet-stream',
  });
  createReadStream(file).pipe(response);
}).listen(port, '127.0.0.1', () => {
  console.log(`Serving build on http://127.0.0.1:${port}`);
});
