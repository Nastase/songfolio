import { defineConfig } from 'astro/config';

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
});
