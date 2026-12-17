/**
 * The playground's note: a few properties and one songsheet block, kept as the note's text so
 * that every edit goes through the plugin's own code. Transposing is `transposeSong`, the
 * instrument is `setProperty`, and the block is found by `findSongBlocks`, as in Obsidian.
 * Runs in the browser: no YAML library, only the plugin's line-based property helpers.
 */
import { readProperty, setProperty } from '../../../src/commands/frontmatter';
import { findSongBlocks, type SongBlockRange } from '../../../src/commands/songBlocks';
import { transposeSong } from '../../../src/commands/transpose/edit';
import { resolveInstrument } from '../../../src/model/instrument';
import { DEFAULT_SETTINGS } from '../../../src/settings/values';

/** The properties the playground shows and the plugin reads. */
export const PROPERTY_NAMES = ['title', 'artist', 'key', 'instrument', 'time'] as const;

export interface NoteParts {
	/** The lines before the block: the properties. */
	before: string;
	/** The opening fence line, e.g. "```songsheet". */
	open: string;
	/** The block's body, between its fences. */
	body: string;
	/** The closing fence line and anything after it. */
	close: string;
	/** The properties as the plugin reads them; missing ones are left out. */
	properties: Record<string, string>;
}

function lines(text: string): string[] {
	return text.split(/\r?\n/);
}

function block(all: readonly string[]): SongBlockRange | null {
	return findSongBlocks(all, DEFAULT_SETTINGS.blockName)[0] ?? null;
}

/** Splits a note into its properties and its first songsheet block; null if it has no block. */
export function noteParts(text: string): NoteParts | null {
	const all = lines(text);
	const range = block(all);
	if (!range) return null;
	const properties: Record<string, string> = {};
	for (const name of PROPERTY_NAMES) {
		const value = readProperty(all, name);
		if (value !== null) properties[name] = value;
	}
	return {
		before: all.slice(0, range.start).join('\n'),
		open: all[range.start] ?? '',
		body: all.slice(range.start + 1, range.end).join('\n'),
		close: all.slice(range.end).join('\n'),
		properties,
	};
}

/**
 * A fence for `body`: three backticks, or more when the body has a line of three or more, so
 * that no line typed in the playground can close the block early.
 */
function fenceFor(body: string): string {
	let longest = 2;
	for (const line of lines(body)) {
		const run = /^ {0,3}(`+)/.exec(line)?.[1]?.length ?? 0;
		longest = Math.max(longest, run);
	}
	return '`'.repeat(longest + 1);
}

/** The note with its block's body replaced by `body`. */
export function withBody(text: string, body: string): string {
	const parts = noteParts(text);
	if (!parts) return text;
	const fence = fenceFor(body);
	const after = lines(parts.close).slice(1);
	const head = parts.before === '' ? [] : [parts.before];
	return [...head, `${fence}${DEFAULT_SETTINGS.blockName}`, body, fence, ...after].join('\n');
}

/** The note's instrument, as the plugin resolves it (the default instrument when unset). */
export function instrumentOf(text: string): string {
	return resolveInstrument(readProperty(lines(text), 'instrument'), DEFAULT_SETTINGS.defaultInstrument).instrument.id;
}

/** The note with its `instrument` property set to `id`. */
export function withInstrument(text: string, id: string): string {
	return setProperty(lines(text), 'instrument', id, true).join('\n');
}

/** The note transposed by `semitones`, with its `key`, as the plugin's transpose command does it. */
export function transposeNote(text: string, semitones: number): string {
	const all = lines(text);
	const range = block(all);
	if (!range) return text;
	const instrument = resolveInstrument(readProperty(all, 'instrument'), DEFAULT_SETTINGS.defaultInstrument);
	return transposeSong(all, [range], semitones, instrument.instrument).lines.join('\n');
}

// --- Sharing through the address -------------------------------------------------------------

/** The text as base64url, UTF-8 first, for the address's hash. */
export function encodeNote(text: string): string {
	let binary = '';
	for (const byte of new TextEncoder().encode(text)) binary += String.fromCharCode(byte);
	return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

/** The text of `encodeNote`, or null when `value` is not one. */
export function decodeNote(value: string): string | null {
	try {
		const binary = atob(value.replace(/-/g, '+').replace(/_/g, '/'));
		const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
		return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
	} catch {
		return null;
	}
}
