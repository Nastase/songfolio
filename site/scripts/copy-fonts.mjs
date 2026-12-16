// Copies the latin font files the site uses from the Fontsource packages into src/fonts.
// Run with `npm run fonts` after updating those packages; the copies are committed.
import { copyFileSync, mkdirSync } from 'node:fs';

const files = [
	['@fontsource-variable/fraunces', 'fraunces-latin-opsz-normal.woff2'],
	['@fontsource-variable/dm-sans', 'dm-sans-latin-opsz-normal.woff2'],
	['@fontsource/dm-mono', 'dm-mono-latin-400-normal.woff2'],
	['@fontsource/dm-mono', 'dm-mono-latin-500-normal.woff2'],
];

const out = new URL('../src/fonts/', import.meta.url);
mkdirSync(out, { recursive: true });
for (const [pkg, file] of files) {
	copyFileSync(new URL(`../node_modules/${pkg}/files/${file}`, import.meta.url), new URL(file, out));
	console.log(`src/fonts/${file}`);
}
