/**
 * The example songs, read at build time from the dev vault's public-domain songs. Only
 * `dev-vault/Songs/*.md` is read: never `dev-vault/Private/`, which holds copyrighted songs.
 */
import { parse } from 'yaml';

/* eslint-disable @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-argument -- the types come from site/node_modules, which Obsidian's review does not install; `astro check` checks them */
const files = import.meta.glob<string>('../../../dev-vault/Songs/*.md', {
	query: '?raw',
	import: 'default',
	eager: true,
});

/** What a demo needs to draw a song: its note name, properties and songsheet block. */
export interface ExampleSong {
	/** The note's path in the vault, e.g. "Songs/Amazing Grace.md"; its name is the fallback title. */
	sourcePath: string;
	properties: Record<string, unknown>;
	/** The first `songsheet` block's source, without its fences. */
	source: string;
}

const FRONT_MATTER = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/;
const BLOCK = /^(`{3,}|~{3,})songsheet[^\n]*\n([\s\S]*?)\n\1[ \t]*$/m;

/** Splits a note into its properties and first songsheet block; null if it has no block. */
export function readNote(sourcePath: string, text: string): ExampleSong | null {
	const front = FRONT_MATTER.exec(text);
	const raw: unknown = front ? parse(front[1] ?? '') : null;
	const properties = typeof raw === 'object' && raw !== null ? (raw as Record<string, unknown>) : {};
	const body = front ? text.slice(front[0].length) : text;
	const block = BLOCK.exec(body);
	if (!block) return null;
	return { sourcePath, properties, source: block[2] ?? '' };
}

/** The example song in `Songs/<name>.md`. Fails the build if it is missing or has no block. */
export function exampleSong(name: string): ExampleSong {
	const entry = Object.entries(files).find(([path]) => path.endsWith(`/Songs/${name}.md`));
	if (!entry) throw new Error(`No example song "${name}" in dev-vault/Songs`);
	const song = readNote(`Songs/${name}.md`, entry[1]);
	if (!song) throw new Error(`"${name}" has no songsheet block`);
	return song;
}
/* eslint-enable @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-argument -- types from site/node_modules end here */
