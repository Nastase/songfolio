// Checks every internal link of the built site (dist/): the page or file it points to exists, and
// so does its #anchor. Run after `astro build` (npm run build does). Relative links, such as the
// docs' `../instruments/#tunings`, are resolved against their page, as a browser would.
//
// And what search engines read: each page's `<html lang>` matches its language, its canonical
// link is its own address, its hreflang alternates (en, pt-PT, x-default) are pages that exist,
// it is in the sitemap, and another page links to it (none is reachable only by the redirect).
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const dist = fileURLToPath(new URL('../dist/', import.meta.url));
const config = readFileSync(fileURLToPath(new URL('../astro.config.mjs', import.meta.url)), 'utf8');
const base = (/base:\s*'([^']*)'/.exec(config)?.[1] ?? '/').replace(/\/?$/, '/');
const site = /site:\s*'([^']*)'/.exec(config)?.[1] ?? '';

function htmlFiles(dir) {
	return readdirSync(dir).flatMap((name) => {
		const path = join(dir, name);
		if (statSync(path).isDirectory()) return htmlFiles(path);
		return name.endsWith('.html') ? [path] : [];
	});
}

const decode = (text) => text.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'");

/** The page's URL path: dist/docs/sections/index.html → /songfolio/docs/sections/. */
function urlOf(file) {
	const path = '/' + relative(dist, file).split('\\').join('/');
	return base.replace(/\/$/, '') + path.replace(/index\.html$/, '');
}

/** The dist file a URL path is served from, or null. */
function fileOf(pathname) {
	if (!pathname.startsWith(base)) return null;
	const path = join(dist, decodeURIComponent(pathname.slice(base.length)));
	if (pathname.endsWith('/')) return existsSync(join(path, 'index.html')) ? join(path, 'index.html') : null;
	return existsSync(path) && statSync(path).isFile() ? path : null;
}

const ids = new Map();
function idsOf(file) {
	if (!ids.has(file)) {
		const html = readFileSync(file, 'utf8');
		ids.set(file, new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => decode(m[1]))));
	}
	return ids.get(file);
}

const problems = [];
const pages = htmlFiles(dist);
const linkedTo = new Set();
for (const file of pages) {
	const page = urlOf(file);
	const html = readFileSync(file, 'utf8');
	for (const [, raw] of html.matchAll(/\shref="([^"]*)"/g)) {
		const href = decode(raw);
		if (/^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(href)) continue; // https:, mailto:, obsidian:, …
		const url = new URL(href, `https://site.invalid${page}`);
		const target = url.pathname === page && href.startsWith('#') ? file : fileOf(url.pathname);
		if (url.pathname !== page) linkedTo.add(url.pathname);
		if (!target) {
			problems.push(`${page}: ${href} → no page at ${url.pathname}`);
			continue;
		}
		const anchor = decodeURIComponent(url.hash.slice(1));
		if (anchor && target.endsWith('.html') && !idsOf(target).has(anchor)) {
			problems.push(`${page}: ${href} → no #${anchor} on ${url.pathname}`);
		}
	}
}

// What search engines read.
const sitemap = existsSync(join(dist, 'sitemap-0.xml')) ? readFileSync(join(dist, 'sitemap-0.xml'), 'utf8') : '';
const inSitemap = new Set([...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname));
const ptPrefix = `${base}pt/`;
/** The tag's attributes, from `<link rel="…" …>` markup. */
const attributes = (tag) => Object.fromEntries([...tag.matchAll(/([\w-]+)="([^"]*)"/g)].map((m) => [m[1], decode(m[2])]));
for (const file of pages) {
	const page = urlOf(file);
	const html = readFileSync(file, 'utf8');
	const isPt = page.startsWith(ptPrefix);
	const lang = /<html[^>]*\slang="([^"]+)"/.exec(html)?.[1];
	if (page === `${base}404.html`) {
		if (lang !== 'en') problems.push(`${page}: lang is ${lang}, not en`);
		continue;
	}
	if (lang !== (isPt ? 'pt-PT' : 'en')) problems.push(`${page}: lang is ${lang}`);
	const links = [...html.matchAll(/<link\s[^>]*>/g)].map((m) => attributes(m[0]));
	const canonical = links.filter((l) => l.rel === 'canonical');
	if (canonical.length !== 1 || canonical[0].href !== site + page) {
		problems.push(`${page}: canonical is ${canonical.map((l) => l.href).join(', ') || 'missing'}`);
	}
	const english = isPt ? page.replace(ptPrefix, base) : page;
	const expected = { en: english, 'pt-PT': english.replace(base, ptPrefix), 'x-default': english };
	for (const [hreflang, path] of Object.entries(expected)) {
		const alternate = links.find((l) => l.rel === 'alternate' && l.hreflang === hreflang);
		if (alternate?.href !== site + path) problems.push(`${page}: hreflang ${hreflang} is ${alternate?.href ?? 'missing'}`);
		else if (!fileOf(path)) problems.push(`${page}: hreflang ${hreflang} → no page at ${path}`);
	}
	if (!inSitemap.has(page)) problems.push(`${page}: not in the sitemap`);
	if (page !== base && !linkedTo.has(page)) problems.push(`${page}: no other page links to it`);
}

if (problems.length > 0) {
	console.error(`Link and SEO problems (${problems.length}):\n- ${problems.join('\n- ')}`);
	process.exit(1);
}
console.log(`Links and SEO: ${pages.length} pages checked, no problems.`);
