/**
 * Examples worked out at build time by the plugin's own pure code (no Obsidian): what transposing
 * gives, what "New song" writes, what a ChordPro import makes, and code colouring for song
 * sources. The Features page shows the results, so they can never drift from the plugin.
 */
import { stringify } from 'yaml';
import { readChordPro } from '../../../src/chordpro/read';
import { transposeSong } from '../../../src/commands/transpose/edit';
import { songProperties } from '../../../src/commands/songNote';
import { GUITAR } from '../../../src/model/instrument';
import { parseSong } from '../../../src/parser';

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

/** YAML as Obsidian writes properties: an empty value for null. */
function yamlOf(properties: Record<string, unknown>): string {
	return stringify(properties, { nullStr: '' }).replace(/: \n/g, ':\n');
}

// --- Code colouring ----------------------------------------------------------------------------

function escape(text: string): string {
	return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

const span = (cls: string, text: string) => `<span class="${cls}">${escape(text)}</span>`;

/** A muted line of code, such as a fence or a property marker. */
export const muted = (text: string): string => span('sf-code__muted', text);

/**
 * A songsheet source as HTML for an `sf-code` block: chord lines and inline chords coloured as
 * the parser reads them, the rest escaped.
 */
export function highlightSource(source: string): string {
	const song = parseSong(source);
	const chordLines = new Set<number>();
	const inlineLines = new Set<number>();
	for (const section of song.sections) {
		for (const item of section.items) {
			if (item.kind === 'chords') chordLines.add(item.line);
			if (item.kind === 'lyrics' && item.inlineChords.length > 0) inlineLines.add(item.line);
		}
	}
	return source
		.split('\n')
		.map((line, index) => {
			const number = index + 1;
			if (chordLines.has(number)) return span('sf-code__chord', line);
			if (inlineLines.has(number)) {
				return line
					.split(/(\[[^\]]+\])/)
					.map((part, i) => (i % 2 === 1 ? span('sf-code__chord', part) : escape(part)))
					.join('');
			}
			return escape(line);
		})
		.join('\n');
}

/** A note's properties as HTML for an `sf-code` block, between muted `---` lines. */
export function highlightProperties(properties: string): string {
	return [muted('---'), escape(properties.replace(/\n+$/, '')), muted('---')].join('\n');
}

/**
 * A whole note as HTML for an `sf-code` block: muted properties, then the source, inside muted
 * fences unless `fence` is false.
 */
export function highlightNote(source: string, properties?: string, fence = true): string {
	const parts: string[] = [];
	if (properties) parts.push(highlightProperties(properties));
	const body = highlightSource(source.replace(/\n+$/, ''));
	parts.push(fence ? [muted('```songsheet'), body, muted('```')].join('\n') : body);
	return parts.join('\n');
}
