import { defaultLocale, isLocale, localeInfo, type Locale } from './config';
import { ui, type UiKey } from './ui';

/** The interface string `key` in `locale`. */
export function t(locale: Locale, key: UiKey): string {
	return ui[locale][key];
}

/** The configured base without a trailing slash: '/songfolio', or '' at a domain root. */
function base(): string {
	return import.meta.env.BASE_URL.replace(/\/+$/, '');
}

/**
 * The URL of `path` in `locale`, with the base and, for Portuguese, the /pt prefix.
 * `path` is the page's path as it would be in English without the base, e.g. '/' or
 * '/docs/sections/'. Page paths end in a slash, as the site is built with trailingSlash 'always'.
 */
export function localePath(locale: Locale, path: string): string {
	const clean = path.startsWith('/') ? path : `/${path}`;
	const prefix = locale === defaultLocale ? '' : `/${locale}`;
	return `${base()}${prefix}${clean}`;
}

/** The language a URL path is in, from its /pt prefix. */
export function localeFromPath(pathname: string): Locale {
	const rest = pathname.slice(base().length).split('/')[1];
	return isLocale(rest) ? rest : defaultLocale;
}

/** `pathname` without the base and the locale prefix: the path to pass to `localePath`. */
export function pathWithoutLocale(pathname: string): string {
	let rest = pathname.startsWith(base()) ? pathname.slice(base().length) : pathname;
	const first = rest.split('/')[1];
	if (isLocale(first) && first !== defaultLocale) rest = rest.slice(first.length + 1);
	return rest === '' ? '/' : rest;
}

/** The same page as `pathname` in `locale`. */
export function alternatePath(locale: Locale, pathname: string): string {
	return localePath(locale, pathWithoutLocale(pathname));
}

/** A date written out in `locale`: "9 December 2026", "9 de dezembro de 2026". */
export function formatDate(locale: Locale, date: Date | string): string {
	return new Intl.DateTimeFormat(localeInfo[locale].intl, {
		day: 'numeric',
		month: 'long',
		year: 'numeric',
		timeZone: 'UTC',
	}).format(typeof date === 'string' ? new Date(date) : date);
}

/** A short date in `locale`, for lists: "9 Dec 2026", "9/12/2026". */
export function formatShortDate(locale: Locale, date: Date | string): string {
	return new Intl.DateTimeFormat(localeInfo[locale].intl, {
		day: 'numeric',
		month: 'short',
		year: 'numeric',
		timeZone: 'UTC',
	}).format(typeof date === 'string' ? new Date(date) : date);
}

/** `text` with each `{name}` replaced by `values.name`. */
export function fillIn(text: string, values: Record<string, string>): string {
	return text.replace(/\{(\w+)\}/g, (match, name: string) => values[name] ?? match);
}
