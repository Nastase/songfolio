/** The site's languages. English is the default and has no URL prefix; Portuguese lives under /pt/. */
export const locales = ['en', 'pt'] as const;

export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = 'en';

interface LocaleInfo {
	/** `<html lang>` and `hreflang`. */
	htmlLang: string;
	/** `og:locale`. */
	ogLocale: string;
	/** `Intl` locale for dates and numbers. */
	intl: string;
	/** Shown in the language selector. */
	code: string;
	/** The language's own name, read out after the code. */
	name: string;
}

export const localeInfo: Record<Locale, LocaleInfo> = {
	en: { htmlLang: 'en', ogLocale: 'en_GB', intl: 'en-GB', code: 'EN', name: 'English' },
	pt: { htmlLang: 'pt-PT', ogLocale: 'pt_PT', intl: 'pt-PT', code: 'PT', name: 'Português' },
};

/** `localStorage` keys the head script and the nav controls share. */
export const storageKeys = { lang: 'songfolio-lang', theme: 'songfolio-theme' } as const;

export function isLocale(value: string | undefined): value is Locale {
	return (locales as readonly string[]).includes(value ?? '');
}
