// Draws the social images (Open Graph and Twitter cards, 1200 × 630) for each language into
// public/og/<locale>.png, in headless Chrome with the site's own tokens, fonts and Home copy.
// Run with `npm run social` after changing Home's heading or the look; the images are committed.
// Chrome is found at its usual macOS path, or set CHROME to the browser's executable.
import { mkdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import puppeteer from 'puppeteer-core';
import config from '../astro.config.mjs';
import { en, pt } from '../src/i18n/pages/home.ts';

const site = new URL('../', import.meta.url);
const file = (path) => new URL(path, site).href;
const tokens = readFileSync(new URL('src/styles/tokens.css', site), 'utf8');
const copies = { en, pt };
// The site's address as astro.config.mjs gives it, without the scheme: nastase.github.io/songfolio.
const address = `${new URL(config.base ?? '/', config.site).host}${(config.base ?? '').replace(/\/$/, '')}`;

const fonts = `
@font-face { font-family: 'Fraunces'; font-weight: 100 900; src: url('${file('src/fonts/fraunces-latin-opsz-normal.woff2')}'); }
@font-face { font-family: 'DM Sans'; font-weight: 100 1000; src: url('${file('src/fonts/dm-sans-latin-opsz-normal.woff2')}'); }`;

const tile = `<svg class="tile" width="264" height="330" aria-hidden="true"><defs><pattern id="t" width="66" height="66" patternUnits="userSpaceOnUse"><rect fill="var(--glaze)" width="66" height="66"/><path fill="none" stroke="var(--cobalt)" stroke-width="2" d="M33 6 C42 20 46 24 60 33 C46 42 42 46 33 60 C24 46 20 42 6 33 C20 24 24 20 33 6 Z"/><circle fill="var(--terracotta)" cx="33" cy="33" r="6"/><path fill="var(--cobalt)" d="M0 0 L10 0 L0 10 Z M66 0 L56 0 L66 10 Z M0 66 L10 66 L0 56 Z M66 66 L56 66 L66 56 Z"/></pattern></defs><rect width="100%" height="100%" fill="url(#t)"/></svg>`;

const mark = `<svg width="44" height="44" viewBox="0 0 32 32" aria-hidden="true"><rect fill="var(--cobalt)" width="32" height="32" rx="8"/><path stroke="var(--on-cobalt)" fill="none" stroke-width="1.5" d="M9 9h14M9 9v14M14 9v14M18 9v14M23 9v14M9 14h14M9 19h14"/><circle fill="var(--terracotta)" cx="18" cy="16.5" r="2.8"/></svg>`;

function page(copy) {
	return `<!doctype html><html><head><meta charset="utf-8"><style>
${tokens}
${fonts}
html, body { margin: 0; width: 1200px; height: 630px; overflow: hidden; }
body { position: relative; background: var(--porcelain); color: var(--ink); font-family: var(--font-sans); }
.text { position: absolute; left: 72px; top: 64px; bottom: 64px; width: 600px; display: flex; flex-direction: column; gap: 28px; }
.brand { display: flex; align-items: center; gap: 14px; font: 700 34px/40px var(--font-display); }
h1 { margin: 0; font: 700 64px/70px var(--font-display); letter-spacing: -0.02em; font-variation-settings: 'opsz' 96; }
.badge { align-self: flex-start; padding: 6px 16px; border-radius: 999px; background: var(--glaze); color: var(--cobalt-strong); font: 700 20px/26px var(--font-sans); }
.url { margin-top: auto; color: var(--ink-muted); font: 500 22px/28px var(--font-sans); }
.tile { position: absolute; right: 0; top: 0; }
.shot { position: absolute; left: 732px; top: 72px; width: 420px; height: 620px; overflow: hidden; background: var(--surface); border: 1px solid var(--line); border-radius: 16px; box-shadow: var(--shadow-float); }
.shot img { display: block; width: 100%; }
.band { position: absolute; left: 0; right: 0; bottom: 0; height: 12px; background: var(--cobalt); }
</style></head><body>
${tile}
<div class="shot"><img src="${file('../docs/images/song.png')}" alt=""></div>
<div class="text">
<div class="brand">${mark}<span>Songfolio</span></div>
<h1>${copy.heading}</h1>
<span class="badge">${copy.badge.replace(' · {version}', '')}</span>
<span class="url">${address}</span>
</div>
<div class="band"></div>
</body></html>`;
}

const browser = await puppeteer.launch({
	executablePath: process.env.CHROME ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
	headless: true,
	args: ['--allow-file-access-from-files'],
});
const out = new URL('public/og/', site);
mkdirSync(out, { recursive: true });
for (const [locale, copy] of Object.entries(copies)) {
	const tab = await browser.newPage();
	await tab.setViewport({ width: 1200, height: 630 });
	// A file URL in the site folder, so the fonts and the screenshot load from disk.
	await tab.goto(file('scripts/'), { waitUntil: 'load' });
	await tab.setContent(page(copy), { waitUntil: 'load' });
	await tab.evaluate(() => document.fonts.ready);
	const path = fileURLToPath(new URL(`${locale}.png`, out));
	await tab.screenshot({ path });
	console.log(`public/og/${locale}.png`);
	await tab.close();
}
await browser.close();
