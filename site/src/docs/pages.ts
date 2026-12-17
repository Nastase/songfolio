/**
 * The docs pages of each language, in sidebar order, and the build check that keeps the two
 * languages in step: every page exists in English and Portuguese, in the same group and order,
 * and every Portuguese page says which English commit it was translated from.
 */
import { getCollection, type CollectionEntry } from 'astro:content';
import { locales, type Locale } from '../i18n/config';
import { docGroups, type DocGroup } from './groups';

export interface DocPage {
	slug: string;
	locale: Locale;
	title: string;
	description: string;
	group: DocGroup;
	order: number;
	entry: CollectionEntry<'docs'>;
}

let all: Promise<Record<Locale, DocPage[]>> | null = null;

/** Every docs page of `locale`, in sidebar order. Fails the build when the languages differ. */
export async function docPages(locale: Locale): Promise<DocPage[]> {
	all ??= load();
	return (await all)[locale];
}

/** The pages of `locale` grouped for the sidebar, empty groups left out. */
export async function docSidebar(locale: Locale): Promise<{ group: DocGroup; pages: DocPage[] }[]> {
	const pages = await docPages(locale);
	return docGroups
		.map((group) => ({ group, pages: pages.filter((page) => page.group === group) }))
		.filter((g) => g.pages.length > 0);
}

async function load(): Promise<Record<Locale, DocPage[]>> {
	const entries = await getCollection('docs');
	const byLocale = Object.fromEntries(locales.map((l) => [l, [] as DocPage[]])) as Record<Locale, DocPage[]>;
	for (const entry of entries) {
		const [locale, slug, ...rest] = entry.id.split('/');
		if (!slug || rest.length > 0 || !(locales as readonly string[]).includes(locale ?? '')) {
			throw new Error(`Docs: unexpected page "${entry.id}"; pages go in content/docs/<locale>/<slug>.md`);
		}
		const { title, description, group, order } = entry.data;
		byLocale[locale as Locale].push({ slug, locale: locale as Locale, title, description, group, order, entry });
	}
	for (const pages of Object.values(byLocale)) {
		pages.sort((a, b) => docGroups.indexOf(a.group) - docGroups.indexOf(b.group) || a.order - b.order);
	}
	check(byLocale);
	return byLocale;
}

function check(byLocale: Record<Locale, DocPage[]>): void {
	const problems: string[] = [];
	const [first, ...others] = locales;
	const reference = new Map(byLocale[first].map((page) => [page.slug, page]));
	for (const locale of others) {
		const pages = new Map(byLocale[locale].map((page) => [page.slug, page]));
		for (const slug of reference.keys()) if (!pages.has(slug)) problems.push(`${slug} has no ${locale} page`);
		for (const [slug, page] of pages) {
			const source = reference.get(slug);
			if (!source) problems.push(`${locale}/${slug} has no ${first} page`);
			else if (source.group !== page.group || source.order !== page.order) {
				problems.push(`${locale}/${slug} is in ${page.group} #${page.order}, the ${first} page in ${source.group} #${source.order}`);
			}
			if (!page.entry.data.translatedFrom) problems.push(`${locale}/${slug} has no translatedFrom`);
		}
	}
	for (const locale of locales) {
		const seen = new Map<string, string>();
		for (const page of byLocale[locale]) {
			const key = `${page.group} #${page.order}`;
			const other = seen.get(key);
			if (other) problems.push(`${locale}/${page.slug} and ${locale}/${other} are both ${key}`);
			seen.set(key, page.slug);
		}
	}
	if (problems.length > 0) throw new Error(`Docs are out of step:\n- ${problems.join('\n- ')}`);
}
