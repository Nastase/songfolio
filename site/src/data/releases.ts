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

const files = import.meta.glob<Release[]>('./releases.json', { eager: true, import: 'default' });
const data: Release[] = Object.values(files)[0] ?? [];

/** Published releases, newest first. */
export const releases: readonly Release[] = [...data].sort((a, b) => b.date.localeCompare(a.date));

/** The newest release, or null when the release notes have not been fetched. */
export const latestRelease: Release | null = releases[0] ?? null;

/** The plugin's current version: the newest release, else the version in manifest.json. */
export const pluginVersion: string = latestRelease?.tag ?? manifest.version;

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
