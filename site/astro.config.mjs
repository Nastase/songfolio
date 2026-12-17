import { satteri } from '@astrojs/markdown-satteri';
import sitemap from '@astrojs/sitemap';
import { defineConfig } from 'astro/config';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { docsMarkdown } from './src/docs/markdown.ts';

const shim = fileURLToPath(new URL('./src/shim/obsidian.ts', import.meta.url));

/**
 * The plugin's esbuild build loads `.woff2` files as base64 strings (`loader` in the root
 * esbuild.config.mjs): src/render/tab/bravura.ts imports alphaTab's Bravura music font that way
 * and wraps it in a data URL. Vite would give a file URL instead, so this does the same here.
 */
const woff2AsBase64 = {
	name: 'songfolio-woff2-base64',
	enforce: 'pre',
	load(id) {
		const path = id.split('?')[0];
		if (!path.endsWith('.woff2') || !path.includes('@coderline/alphatab')) return null;
		return `export default ${JSON.stringify(readFileSync(path).toString('base64'))};`;
	},
};

export default defineConfig({
	// Custom domain later: set site to it and base to '/', and add public/CNAME.
	// These two values are the only places that know the site's address.
	site: 'https://nastase.github.io',
	base: '/songfolio',
	trailingSlash: 'always',
	i18n: {
		defaultLocale: 'en',
		locales: ['en', 'pt'],
		routing: { prefixDefaultLocale: false },
	},
	integrations: [
		// Both languages, each page with its hreflang alternates. The 404 is left out (noindex).
		sitemap({
			i18n: { defaultLocale: 'en', locales: { en: 'en', pt: 'pt-PT' } },
			filter: (page) => !/\/404\/?$/.test(page),
		}),
	],
	markdown: {
		// The docs draw code in the design system's style, and songsheet fences as live songs
		// (src/docs/markdown.ts), so no syntax highlighter.
		syntaxHighlight: false,
		processor: satteri({ hastPlugins: [docsMarkdown()] }),
	},
	vite: {
		plugins: [woff2AsBase64],
		// The plugin's renderers import 'obsidian'; on the site that is a small stand-in.
		resolve: { alias: { obsidian: shim } },
		// The site imports the plugin's code from ../src and example songs from ../dev-vault/Songs.
		server: { fs: { allow: ['..'] } },
		// alphaTab is one 1.2 MB chunk, loaded only when a demo draws a %tab (as in the plugin).
		build: { chunkSizeWarningLimit: 1300 },
	},
});
