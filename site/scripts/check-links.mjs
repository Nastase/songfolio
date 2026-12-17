// Checks every internal link of the built site (dist/): the page or file it points to exists, and
// so does its #anchor. Run after `astro build` (npm run build does). Relative links, such as the
// docs' `../instruments/#tunings`, are resolved against their page, as a browser would.
//
// Pages of later phases are listed in PENDING until they are built; remove each as it lands.
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const dist = fileURLToPath(new URL('../dist/', import.meta.url));
const config = readFileSync(fileURLToPath(new URL('../astro.config.mjs', import.meta.url)), 'utf8');
const base = (/base:\s*'([^']*)'/.exec(config)?.[1] ?? '/').replace(/\/?$/, '/');

/** Routes not built yet (without the base or /pt): S5 playground, S6 release notes, S7 install. */
const PENDING = ['/playground/', '/releases/', '/install/'];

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

const pending = (pathname) => {
	const rest = pathname.slice(base.length - 1).replace(/^\/pt\//, '/');
	return PENDING.some((route) => rest.startsWith(route));
};

const problems = [];
const pages = htmlFiles(dist);
for (const file of pages) {
	const page = urlOf(file);
	const html = readFileSync(file, 'utf8');
	for (const [, raw] of html.matchAll(/\shref="([^"]*)"/g)) {
		const href = decode(raw);
		if (/^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(href)) continue; // https:, mailto:, obsidian:, …
		const url = new URL(href, `https://site.invalid${page}`);
		const target = url.pathname === page && href.startsWith('#') ? file : fileOf(url.pathname);
		if (!target) {
			if (!pending(url.pathname)) problems.push(`${page}: ${href} → no page at ${url.pathname}`);
			continue;
		}
		const anchor = decodeURIComponent(url.hash.slice(1));
		if (anchor && target.endsWith('.html') && !idsOf(target).has(anchor)) {
			problems.push(`${page}: ${href} → no #${anchor} on ${url.pathname}`);
		}
	}
}

if (problems.length > 0) {
	console.error(`Broken links (${problems.length}):\n- ${problems.join('\n- ')}`);
	process.exit(1);
}
console.log(`Links: ${pages.length} pages checked, no broken links.`);
