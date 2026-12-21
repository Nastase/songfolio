/**
 * The plugin's published releases, from `releases.json` (fetched from GitHub by `npm run releases`
 * and in CI, gitignored). The file may be missing in a fresh clone: the site still builds, with the
 * version from the root manifest.json and no release details.
 */
import manifest from '../../../manifest.json';

export interface Release {
	tag: string;
	/** ISO date it was published. */
	date: string;
	/** Markdown, as written on GitHub. */
	body: string;
}

/* eslint-disable @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-argument -- the types come from site/node_modules, which Obsidian's review does not install; `astro check` checks them */
const files = import.meta.glob<Release[]>('./releases.json', { eager: true, import: 'default' });
const data: Release[] = Object.values(files)[0] ?? [];
/* eslint-enable @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-argument -- types from site/node_modules end here */

/** Published releases, newest first. */
export const releases: readonly Release[] = [...data].sort((a, b) => b.date.localeCompare(a.date));

/** The newest release, or null when the release notes have not been fetched. */
export const latestRelease: Release | null = releases[0] ?? null;

/** The plugin's current version: the newest release, else the version in manifest.json. */
export const pluginVersion: string = latestRelease?.tag ?? manifest.version;

/** The repository's releases on GitHub, and their Atom feed. */
export const githubReleases = 'https://github.com/Nastase/songfolio/releases';
export const releasesFeed = `${githubReleases}.atom`;

/** The release's page on GitHub. */
export function githubRelease(tag: string): string {
	return `${githubReleases}/tag/${encodeURIComponent(tag)}`;
}

/** The release's anchor on the release notes page: `1.2.0` → `v1-2-0`. */
export function releaseAnchor(tag: string): string {
	return 'v' + tag.replace(/^v/i, '').replace(/[^\w-]+/g, '-');
}

/** A release's notes, split the way the release notes page draws them. */
export interface ReleaseNotes {
	/** The opening paragraph without its "Needs Obsidian" sentence; inline Markdown. Empty if none. */
	lead: string;
	/** The Obsidian version the opening paragraph says the release needs, such as "1.10". */
	requires: string | null;
	/** The rest, as Markdown: bold lines and headings of any level are `###` headings. */
	body: string;
	/** True when the body has headings: the lead is then drawn as the release's title. */
	sectioned: boolean;
}

/**
 * Splits a release's notes. They start with a line such as "Ukulele, baritone ukulele and
 * cavaquinho. Needs Obsidian 1.10 or later.", then paragraphs, and lists under bold lines such as
 * `**Fixes**`, which GitHub draws as headings would be. Those become `###` headings, as do real
 * headings of any level, so the page's own heading levels stay in order.
 */
export function splitNotes(markdown: string): ReleaseNotes {
	const text = markdown.replace(/\r\n?/g, '\n').trim();
	const end = text.search(/\n\s*\n/);
	const first = end === -1 ? text : text.slice(0, end);
	const hasLead = first !== '' && !/^(?:[-*+] |\d+[.)] |#|\*\*[^*]+\*\*\s*(?:\n|$)|>|```|\|)/.test(first);
	let lead = hasLead ? first : '';
	let requires: string | null = null;
	lead = lead
		.replace(/\s*Needs Obsidian (\d+(?:\.\d+)*) or later\.?/, (_, version: string) => {
			requires = version;
			return '';
		})
		.trim();
	const rest = (hasLead ? (end === -1 ? '' : text.slice(end)) : text)
		.replace(/^\*\*([^*\n]+?)\*\*[ \t]*$/gm, '\n### $1\n')
		.replace(/^#{1,6}[ \t]+/gm, '### ')
		.trim();
	return { lead, requires, body: rest, sectioned: /^### /m.test(rest) };
}

/** What the "New in" card shows of a release. */
export interface ReleaseSummary {
	/** The first sentence of the notes, such as "ChordPro import and export". */
	title: string;
	/** The opening paragraph after the title, when the notes have one; inline Markdown. */
	intro: string | null;
	/** Otherwise the first three items of the first list; inline Markdown. */
	points: string[];
}

/**
 * The summary of a release's notes. Release notes start with a line such as "ChordPro import and
 * export. Needs Obsidian 1.10 or later.", then either a paragraph or bold headings with lists.
 */
export function summarise(body: string): ReleaseSummary {
	const paragraphs = body
		.replace(/\r\n/g, '\n')
		.split(/\n\s*\n/)
		.map((p) => p.trim())
		.filter(Boolean);
	const first = paragraphs[0] ?? '';
	const title = (/^(.+?)\.(\s|$)/.exec(first)?.[1] ?? first).trim();
	const second = paragraphs[1] ?? '';
	const isPlain = second !== '' && !second.startsWith('**') && !second.startsWith('-') && !second.startsWith('#');
	const points = body
		.split('\n')
		.filter((line) => /^\s*[-*] /.test(line))
		.slice(0, 3)
		.map((line) => line.replace(/^\s*[-*] /, '').trim());
	return { title, intro: isPlain ? second : null, points: isPlain ? [] : points };
}
