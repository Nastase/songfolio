/**
 * Examples worked out at build time by the plugin's own pure code (no Obsidian): what transposing
 * gives, what "New song" writes, and what a ChordPro import makes; code colouring is in
 * highlight.ts. The Features page shows the results, so they can never drift from the plugin.
 */
import { stringify } from 'yaml';
import { readChordPro } from '../../../src/chordpro/read';
import { transposeSong } from '../../../src/commands/transpose/edit';
import { songProperties } from '../../../src/commands/songNote';
import { GUITAR } from '../../../src/model/instrument';

/** The block of a note transposed by `semitones`, and the new `key` property. */
export function transposed(source: string, key: string, semitones: number): { source: string; key: string | null } {
	const body = source.replace(/\n+$/, '').split('\n');
	const lines = ['---', `key: ${key}`, '---', '```songsheet', ...body, '```'];
	const block = { start: 3, end: 3 + body.length + 1 };
	const edit = transposeSong(lines, [block], semitones, GUITAR);
	return { source: edit.lines.slice(block.start + 1, block.end).join('\n'), key: edit.key };
}

/** The properties "New song" writes for a song, as YAML, with the plugin's default settings. */
export function newSongProperties(title: string, artist: string): string {
	const properties = songProperties(
		{ title, artist, instrument: GUITAR.id },
		{ name: 'type', value: 'song' },
		null,
		() => '',
	);
	return yamlOf(properties);
}

/** A ChordPro song as the importer turns it into a note: properties, then the block. */
export function importChordPro(text: string): { properties: string; source: string } {
	const song = readChordPro(text)[0];
	if (!song) throw new Error('The ChordPro example has no song');
	const properties: Record<string, unknown> = {};
	for (const name of ['title', 'artist', 'key'] as const) if (song[name] !== null) properties[name] = song[name];
	return { properties: yamlOf(properties), source: song.body };
}

/* eslint-disable @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-return -- the types come from site/node_modules, which Obsidian's review does not install; `astro check` checks them */
/** YAML as Obsidian writes properties: an empty value for null. */
function yamlOf(properties: Record<string, unknown>): string {
	return stringify(properties, { nullStr: '' }).replace(/: \n/g, ':\n');
}
/* eslint-enable @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-return -- types from site/node_modules end here */

export { highlightNote, highlightProperties, highlightSource, muted } from './highlight';
