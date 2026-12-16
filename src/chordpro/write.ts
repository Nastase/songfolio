/**
 * Writes a song as ChordPro (R25), from the song model, as the renderers read it.
 * Pure TypeScript: no Obsidian imports, so it can be unit-tested.
 *
 * The output keeps to the widely read ChordPro 6 directives. What only Songfolio uses goes in
 * custom directives other programs ignore, so importing an export gives back the same song
 * (R26), except the rhythm of `%tab` blocks:
 *
 * - `{x_songfolio_pattern: A 8: d.d. dudu}` and `{x_songfolio_strum: A}` for strumming;
 * - `{x_songfolio_section: Intro}` before the comment or environment that starts a section, so
 *   the section is not read as a lyric comment, and its note is told from its name.
 *
 * Reference: https://www.chordpro.org/chordpro/chordpro-directives/
 */

import { isSectionName } from '../commands/import/convert';
import { GUITAR, type Instrument } from '../model/instrument';
import type { ChordLineToken, Section, Song, SongItem, SongMeta } from '../model/song';
import { formatDuration } from '../parser/properties';
import { parseTuning } from '../parser/tuning';
import { texToAscii } from './texToAscii';

/** The custom directives Songfolio writes and reads back. */
export const SONGFOLIO_DIRECTIVES = {
	pattern: 'x_songfolio_pattern',
	strum: 'x_songfolio_strum',
	section: 'x_songfolio_section',
} as const;

type EnvironmentKind = 'verse' | 'chorus' | 'bridge';

/** A chord or other words at a column of the lyric. */
interface Mark {
	text: string;
	col: number;
	/** Where the mark ends in the source line, to join marks that touch (`G/`). */
	end: number;
	chord: boolean;
}

/** Several songs of one note as one ChordPro text, separated by `{new_song}`. */
export function joinSongs(songs: readonly string[]): string {
	return songs.map((song) => song.trimEnd()).join('\n\n{new_song}\n\n') + '\n';
}

/** A song and its note's properties as ChordPro text. */
export function writeChordPro(song: Song, meta: SongMeta, instrument: Instrument): string {
	const lines: string[] = [];
	const directive = (name: string, value?: string | number | null) => {
		if (value === undefined) lines.push(`{${name}}`);
		else if (value !== null && String(value).trim() !== '') lines.push(`{${name}: ${oneLine(String(value))}}`);
	};

	directive('title', meta.title);
	directive('artist', meta.artist);
	directive('key', meta.key);
	directive('capo', meta.capo);
	directive('tempo', meta.tempo);
	directive('time', meta.time);
	directive('duration', meta.duration === null ? null : formatDuration(meta.duration));
	directive('meta', `instrument ${instrument.id}`);
	if (meta.tuning !== null) directive('meta', `tuning ${meta.tuning}`);
	if (meta.difficulty !== null) directive('meta', `difficulty ${meta.difficulty}`);

	// Chord shapes, the first of each chord, as the parser keeps them. Other instruments than the
	// guitar name theirs, so a program set up for the guitar leaves them out.
	const define = instrument === GUITAR ? 'define' : `define-${instrument.id.replace(/\s+/g, '_')}`;
	const defined = new Set<string>();
	for (const shape of song.shapes) {
		if (defined.has(shape.chord)) continue;
		defined.add(shape.chord);
		directive(define, defineValue(shape.chord, shape.frets));
	}
	for (const pattern of song.patterns) {
		const written = song.directives.find((found) => found.name === 'pattern' && found.line === pattern.line);
		if (written) directive(SONGFOLIO_DIRECTIVES.pattern, written.args.trim());
	}

	const tuning = parseTuning(meta.tuning, instrument);
	for (const section of song.sections) {
		const written = writeSection(section, (source) => texToAscii(source, instrument, tuning));
		if (written.length === 0) continue;
		if (lines.length > 0) lines.push('');
		lines.push(...written);
	}
	return `${lines.join('\n')}\n`;
}

/**
 * `C base-fret 1 frets x 3 2 0 1 0`. ChordPro counts frets from `base-fret`; it is 1 while every
 * fret fits in the first four, and otherwise the lowest fretted note, so the diagram spans them.
 */
export function defineValue(chord: string, frets: readonly (number | null)[]): string {
	const fretted = frets.filter((fret): fret is number => fret !== null && fret > 0);
	const highest = Math.max(0, ...fretted);
	const base = highest <= 4 ? 1 : Math.min(...fretted);
	const written = frets.map((fret) => (fret === null ? 'x' : fret === 0 ? '0' : String(fret - base + 1)));
	return `${chord} base-fret ${base} frets ${written.join(' ')}`;
}

/** The environment a section name reads as: verse, chorus or bridge, in English or Portuguese. */
export function environmentOf(name: string): EnvironmentKind | null {
	if (!isSectionName(name)) return null;
	const lower = name.trim().toLowerCase();
	if (/^(verse|verso|estrofe)(\s|$)/.test(lower)) return 'verse';
	if (/^(chorus|refrão|refrao)(\s|$)/.test(lower)) return 'chorus';
	if (/^(bridge|ponte)(\s|$)/.test(lower)) return 'bridge';
	return null;
}

function writeSection(section: Section, tabToAscii: (source: string) => string[]): string[] {
	const items = trimBlanks(section.items);
	const strum = section.strum ? [strumDirective(section.strum.name, section.strum.draw)] : [];
	const body = () => writeItems(items, tabToAscii);
	if (section.name === null) return [...strum, ...body()];

	const { name, note } = section;
	const heading = note ? `${name} ${note}` : name;
	const environment = environmentOf(name);
	const blocks = items.filter((item) => item.kind !== 'blank');

	// `[Chorus] (repeat)`, empty: the chorus sung again.
	if (items.length === 0 && environment === 'chorus' && note === '(repeat)' && strum.length === 0) {
		return [`{chorus: ${oneLine(name)}}`];
	}
	// A section holding a tab and nothing else: a tab environment with the section's name.
	const only = blocks[0];
	if (
		blocks.length === 1 &&
		(only?.kind === 'ascii' || only?.kind === 'tab') &&
		note === null &&
		strum.length === 0 &&
		!/^\d+\.?$/.test(name)
	) {
		return [`{start_of_tab: ${oneLine(name)}}`, ...tabLines(only, tabToAscii), '{end_of_tab}'];
	}
	// Verse, chorus and bridge environments; a tab inside one would end it, so such a section is
	// written as the others are.
	if (environment !== null && blocks.length > 0 && !blocks.some((item) => item.kind === 'ascii' || item.kind === 'tab')) {
		const marker = note ? [`{${SONGFOLIO_DIRECTIVES.section}: ${oneLine(name)}}`] : [];
		return [
			...marker,
			`{start_of_${environment}: ${oneLine(heading)}}`,
			...strum,
			...body(),
			`{end_of_${environment}}`,
		];
	}
	return [`{${SONGFOLIO_DIRECTIVES.section}: ${oneLine(name)}}`, `{comment: ${oneLine(heading)}}`, ...strum, ...body()];
}

function strumDirective(name: string, draw: boolean): string {
	return `{${SONGFOLIO_DIRECTIVES.strum}: ${oneLine(name)}${draw ? ' +draw' : ''}}`;
}

function writeItems(items: readonly SongItem[], tabToAscii: (source: string) => string[]): string[] {
	const lines: string[] = [];
	for (let index = 0; index < items.length; index++) {
		const item = items[index] as SongItem;
		switch (item.kind) {
			case 'blank':
				lines.push('');
				break;
			case 'chords': {
				// Over the next lyric line, as the renderer pairs them; alone otherwise.
				const next = items[index + 1];
				const lyric = next?.kind === 'lyrics' && next.inlineChords.length === 0 ? next.text : null;
				if (lyric !== null) index++;
				lines.push(inlineLine(chordMarks(item.tokens), lyric ?? ''));
				break;
			}
			case 'lyrics':
				lines.push(
					inlineLine(
						item.inlineChords.map((chord) => ({
							text: chord.text,
							col: chord.col,
							end: chord.col,
							chord: true,
						})),
						item.text,
					),
				);
				break;
			case 'ascii':
			case 'tab':
				lines.push('{start_of_tab}', ...tabLines(item, tabToAscii), '{end_of_tab}');
				break;
			case 'strum':
				lines.push(strumDirective(item.name, item.draw));
				break;
		}
	}
	return lines;
}

/** The lines of a tab environment: an ASCII block as written, a `%tab` as ASCII tab. */
function tabLines(item: SongItem & { kind: 'ascii' | 'tab' }, tabToAscii: (source: string) => string[]): string[] {
	if (item.kind === 'ascii') return item.lines.map((line) => line.trimEnd());
	const ascii = tabToAscii(item.source);
	// Beats that give no notes are kept as written, so nothing is lost.
	return ascii.length > 0 ? ascii : item.source.split('\n').filter((line) => line.trim() !== '');
}

/**
 * The tokens of a chord line as marks: a chord alone, or other words; tokens that touch, as `G/`
 * (a chord and a strum), stay together, so they come back as written.
 */
function chordMarks(tokens: readonly ChordLineToken[]): Mark[] {
	const marks: Mark[] = [];
	for (const token of tokens) {
		const text = token.kind === 'chord' ? token.chord.text : token.text;
		const end = token.col + token.text.length;
		const last = marks[marks.length - 1];
		if (last && token.col === last.end) {
			last.text += text;
			last.end = end;
			last.chord = false;
			continue;
		}
		marks.push({ text, col: token.col, end, chord: token.kind === 'chord' });
	}
	return marks;
}

/**
 * A lyric with its marks in brackets at their columns: `[C]` for a chord, `[*x4]` for other words.
 * A mark past the end of the lyric gets spaces before it, so it keeps its column. Brackets in the
 * lyric itself would read as chords, so they become parentheses.
 */
function inlineLine(marks: readonly Mark[], lyric: string): string {
	let text = lyric.replace(/\[/g, '(').replace(/\]/g, ')');
	let line = '';
	let from = 0;
	for (const mark of [...marks].sort((a, b) => a.col - b.col)) {
		if (mark.col > text.length) text = text.padEnd(mark.col);
		const inside = mark.text.replace(/\]/g, ')');
		line += text.slice(from, mark.col) + (mark.chord ? `[${inside}]` : `[*${inside}]`);
		from = mark.col;
	}
	return (line + text.slice(from)).trimEnd();
}

/** The items without blank lines at either end. */
function trimBlanks(items: readonly SongItem[]): SongItem[] {
	let start = 0;
	let end = items.length;
	while (start < end && items[start]?.kind === 'blank') start++;
	while (end > start && items[end - 1]?.kind === 'blank') end--;
	return items.slice(start, end);
}

/** A directive's value on one line. */
function oneLine(value: string): string {
	return value.replace(/\s+/g, ' ').trim();
}
