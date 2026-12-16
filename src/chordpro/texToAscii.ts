/**
 * The alphaTex beats of a `%tab` block as ASCII tab, for ChordPro export (R25): the reverse of
 * `asciiToTex`. ASCII tab has no rhythm, so every beat takes one column; bar lines are kept, and
 * chord names (`{ch "Am"}`) go on a line above the strings.
 * Pure TypeScript: no Obsidian imports, so it can be unit-tested.
 */

import type { Instrument } from '../model/instrument';
import type { Tuning } from '../parser/tuning';

/** One beat: the text of each string that sounds (1 is the top string), and its chord name. */
interface Beat {
	notes: Map<number, string>;
	chord: string | null;
}

/** A bar's beats, and whether it starts a new line of the source. */
interface Bar {
	beats: Beat[];
	newLine: boolean;
}

/** Note effects drawn after the fret: hammer-on, pull-off, slide, bend, vibrato. */
const EFFECT_MARKS: Record<string, string> = { h: 'h', p: 'p', sl: '/', ss: '/', b: 'b', v: '~' };

/** A metadata tag, such as `\ts 3 4` or `\section "Intro"`, with its arguments. */
const TAG = /\\[A-Za-z]+/y;
const SPACE = /\s+/y;
const LINE_COMMENT = /\/\/[^\n]*/y;
const BLOCK_COMMENT = /\/\*[\s\S]*?(\*\/|$)/y;
const STRING = /"[^"]*"|'[^']*'/y;
/** A note: `5.3`, `x.3` (dead), `-.3` (tie), with an optional duration, `5.3.8`. */
const NOTE = /(\d+|x|X|-)\.(\d+)(?:\.\d+)?/y;
/** A rest: `r`, or `r.4` with a duration. */
const REST = /r(?:\.\d+)?(?![\w.])/y;
const DURATION = /:\d+/y;
const REPEAT = /\*(\d+)/y;
/** After `)`: the duration of a chord of notes, `(0.3 0.4).4`. */
const GROUP_DURATION = /\.\d+/y;
/** An argument of a metadata tag: a string, a number, or a word that is not a note or a rest. */
const TAG_ARGUMENT = /"[^"]*"|'[^']*'|-?\d+(?![.\d])|(?!r(?![\w.]))[A-Za-z#][\w#]*(?![.\w])/y;

/**
 * The beats of an alphaTex source as ASCII tab lines for an instrument and its tuning: one line
 * per string, top string first, named by the tuning, and a chord line above when the beats name
 * chords. A new line of the source that starts a bar starts a new system. Empty when no beat
 * holds a note.
 */
export function texToAscii(source: string, instrument: Instrument, tuning: Tuning): string[] {
	const bars = readBars(source);
	if (!bars.some((bar) => bar.beats.some((beat) => beat.notes.size > 0))) return [];

	const names = stringNames(instrument, tuning);
	const systems: Bar[][] = [];
	for (const bar of bars) {
		if (bar.beats.length === 0) continue;
		const last = systems[systems.length - 1];
		if (!last || bar.newLine) systems.push([bar]);
		else last.push(bar);
	}

	const lines: string[] = [];
	systems.forEach((system, index) => {
		if (index > 0) lines.push('');
		lines.push(...drawSystem(system, names));
	});
	return lines;
}

/** The string names, top string first, padded to one width: `e`, `B`… `E` on guitar. */
function stringNames(instrument: Instrument, tuning: Tuning): string[] {
	const notes = tuning.valid && tuning.notes.length === instrument.strings ? tuning.notes : [...instrument.standard];
	const top = [...notes].reverse().map((note) => note.charAt(0).toUpperCase() + note.slice(1));
	// The top string is written in lower case when another string has its name: `e` over `E`.
	const first = top[0] ?? '';
	if (top.slice(1).some((name) => name.toLowerCase() === first.toLowerCase())) top[0] = first.toLowerCase();
	const width = Math.max(...top.map((name) => name.length));
	return top.map((name) => name.padEnd(width));
}

/** One system: a chord line when any beat names a chord, then a line per string. */
function drawSystem(bars: readonly Bar[], names: readonly string[]): string[] {
	const strings = names.map((name) => `${name}|`);
	let chords = ' '.repeat(strings[0]?.length ?? 0);
	let chordEnd = 0;

	const pad = (count: number) => {
		for (let index = 0; index < strings.length; index++) strings[index] += '-'.repeat(count);
	};
	for (const bar of bars) {
		pad(1);
		for (const beat of bar.beats) {
			const at = strings[0]?.length ?? 0;
			// A chord name stays clear of the one before it.
			if (beat.chord !== null && at < chordEnd + 1) pad(chordEnd + 1 - at);
			const start = strings[0]?.length ?? 0;
			if (beat.chord !== null) {
				chords = chords.padEnd(start) + beat.chord;
				chordEnd = chords.length;
			}
			const width = Math.max(1, ...[...beat.notes.values()].map((text) => text.length));
			strings.forEach((_, index) => {
				const text = beat.notes.get(index + 1) ?? '';
				strings[index] += text.padEnd(width, '-') + '-';
			});
		}
		for (let index = 0; index < strings.length; index++) strings[index] += '|';
	}
	return chords.trim() === '' ? strings : [chords.trimEnd(), ...strings];
}

/** Reads the beats of an alphaTex source into bars. */
function readBars(source: string): Bar[] {
	const bars: Bar[] = [{ beats: [], newLine: true }];
	let newLine = true;
	let pos = 0;
	const bar = () => bars[bars.length - 1] as Bar;
	const at = (pattern: RegExp): RegExpExecArray | null => {
		pattern.lastIndex = pos;
		const match = pattern.exec(source);
		if (match) pos = pattern.lastIndex;
		return match;
	};
	const skipSpace = () => {
		for (;;) {
			const space = at(SPACE);
			if (space) {
				if (space[0].includes('\n')) newLine = true;
				continue;
			}
			if (at(LINE_COMMENT) || at(BLOCK_COMMENT)) continue;
			return;
		}
	};
	const addBeat = (beat: Beat) => {
		const current = bar();
		if (current.beats.length === 0) current.newLine = newLine;
		newLine = false;
		REPEAT.lastIndex = pos;
		const repeat = at(REPEAT);
		const times = repeat ? Math.max(1, Number(repeat[1])) : 1;
		current.beats.push(beat);
		for (let count = 1; count < times; count++) current.beats.push({ notes: new Map(beat.notes), chord: null });
	};

	while (pos < source.length) {
		skipSpace();
		if (pos >= source.length) break;
		const ch = source[pos];
		if (ch === '|') {
			pos++;
			bars.push({ beats: [], newLine: false });
			continue;
		}
		if (at(TAG)) {
			// Its arguments: strings, numbers and words, up to the next beat.
			for (;;) {
				skipSpace();
				if (!at(TAG_ARGUMENT)) break;
			}
			continue;
		}
		if (at(DURATION)) continue;
		if (at(REST)) {
			const effects = readEffects();
			addBeat({ notes: new Map(), chord: effects.chord });
			continue;
		}
		if (ch === '(') {
			pos++;
			const notes = new Map<number, string>();
			for (;;) {
				skipSpace();
				if (pos >= source.length) break;
				if (source[pos] === ')') {
					pos++;
					break;
				}
				const note = readNote();
				if (note) notes.set(note.string, note.text);
				else pos++;
			}
			at(GROUP_DURATION);
			const effects = readEffects();
			addBeat({ notes, chord: effects.chord });
			continue;
		}
		const note = readNote();
		if (note) {
			addBeat({ notes: new Map([[note.string, note.text]]), chord: note.chord });
			continue;
		}
		// Anything else, such as a stray `{…}` or punctuation, is skipped.
		if (ch === '{') readEffects();
		else if (!at(STRING)) pos++;
	}
	return bars;

	/** A note and its effects; the chord name of a single note's beat comes with it. */
	function readNote(): { string: number; text: string; chord: string | null } | null {
		const match = at(NOTE);
		if (!match) return null;
		const fret = (match[1] ?? '').toLowerCase();
		const effects = readEffects();
		const text = fret === '-' ? '' : fret + effects.marks;
		return { string: Number(match[2]), text, chord: effects.chord };
	}

	/** `{ch "Am" h d}`: the chord name and the effects drawn after a fret. */
	function readEffects(): { chord: string | null; marks: string } {
		if (source[pos] !== '{') return { chord: null, marks: '' };
		let depth = 0;
		const start = pos;
		while (pos < source.length) {
			const ch = source[pos];
			if (ch === '"' || ch === "'") {
				STRING.lastIndex = pos;
				pos = STRING.exec(source) ? STRING.lastIndex : pos + 1;
				continue;
			}
			pos++;
			if (ch === '{' || ch === '(') depth++;
			else if ((ch === '}' || ch === ')') && --depth === 0) break;
		}
		const inside = source.slice(start + 1, pos - 1);
		const chord = /\bch\s+(?:"([^"]*)"|'([^']*)'|(\S+))/.exec(inside);
		const words = inside.replace(/"[^"]*"|'[^']*'|\([^)]*\)/g, ' ').split(/\s+/);
		const marks = words.map((word) => EFFECT_MARKS[word] ?? '').join('');
		const name = chord ? (chord[1] ?? chord[2] ?? chord[3] ?? '').trim() : '';
		return { chord: name === '' ? null : name, marks };
	}
}
