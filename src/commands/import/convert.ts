/**
 * Turns a song pasted from a chord site into the text of a songsheet block, plus the properties
 * found in it (R11). Written against pastes from Ultimate Guitar and Cifra Club.
 * Pure TypeScript: no Obsidian imports, so it can be unit-tested.
 */

import { isChordLine, isChordSymbol, TAB_SIZE } from '../../parser';
import { GUITAR, INSTRUMENTS, nameKey, type Instrument } from '../../model/instrument';
import { parseTuning } from '../../parser/tuning';
import { findTabSystems, isTabLine } from './asciiTab';

export interface ImportedSong {
	title: string | null;
	artist: string | null;
	key: string | null;
	capo: number | null;
	tuning: string | null;
	tempo: number | null;
	difficulty: string | null;
	/** Time signature, such as `3/4`; null when the paste gives none. */
	time: string | null;
	/** Duration as written, such as `3:45`; null when the paste gives none. */
	duration: string | null;
	/** Tags for the `tags` property; null or missing when the paste gives none. */
	tags?: string[] | null;
	/** Other properties for the note, by name (ChordPro's `composer`, `album`…). */
	extra?: Record<string, unknown>;
	/** The instrument the paste names, by its title, tuning or words; null when it names none. */
	named: Instrument | null;
	/** The instrument the song is for, and the tuning was read for. */
	instrument: Instrument;
	/** Text of the songsheet block. */
	body: string;
}

type Meta = Omit<ImportedSong, 'body' | 'named' | 'instrument' | 'tags' | 'extra'>;

export interface ImportOptions {
	/** The instrument of a paste that names none: the default instrument. */
	instrument?: Instrument;
	/** True when `instrument` was chosen, so it is used whatever the paste names. */
	chosen?: boolean;
}

/** Reads a pasted song. */
export function importSong(text: string, options: ImportOptions = {}): ImportedSong {
	const lines = cleanLines(text);
	const meta: Meta = {
		title: null,
		artist: null,
		key: null,
		capo: null,
		tuning: null,
		tempo: null,
		difficulty: null,
		time: null,
		duration: null,
	};
	const { kept, start, titleLine, kind } = readPreamble(lines, meta);

	const named = namedInstrument(kind, meta.tuning, lines.slice(0, start).filter((_, index) => index !== titleLine));
	const fallback = options.instrument ?? GUITAR;
	const instrument = options.chosen ? fallback : (named ?? fallback);
	if (meta.tuning !== null) meta.tuning = readTuning(meta.tuning, instrument);

	let body = [...kept, ...lines.slice(start)];
	body = splitHeaderChords(body);
	body = labelsToHeaders(body);
	body = escapeDirectives(body);
	body = wrapTabs(body);
	body = collapseBlanks(body);
	return { ...meta, named, instrument, body: body.length > 0 ? `${body.join('\n')}\n` : '' };
}

// --- Cleaning -------------------------------------------------------------------------------

/** Zero-width characters: Cifra Club starts most lines with one. */
const ZERO_WIDTH = /[\u200B-\u200D\u2060\uFEFF]/g;
/** Spaces other than the plain one, such as the no-break spaces web pages use. */
const SPACES = /[\u00A0\u1680\u2000-\u200A\u202F\u205F\u3000]/g;
/** Ultimate Guitar's own markup, kept in some copies: `[ch]Am[/ch]`, `[tab]…[/tab]`. */
const UG_MARKUP = /\[\/?(ch|tab)\]/g;

/** The lines of a paste: line ends, zero-width characters, odd spaces and tabs made plain. */
export function cleanLines(text: string): string[] {
	let clean = text.replace(/\r\n?/g, '\n').replace(ZERO_WIDTH, '').replace(SPACES, ' ');
	if (/\[\/(ch|tab)\]/.test(clean)) clean = clean.replace(UG_MARKUP, '');
	return clean.split('\n').map((line) => expandTabs(line).trimEnd());
}

function expandTabs(line: string): string {
	if (!line.includes('\t')) return line;
	let result = '';
	for (const ch of line) {
		result += ch === '\t' ? ' '.repeat(TAB_SIZE - (result.length % TAB_SIZE)) : ch;
	}
	return result;
}

// --- Preamble: title, artist and the song's facts ------------------------------------------------

const BLANK = /^\s*$/;
const HEADER = /^\s*\[[^\]]+\]/;

/** Labels of the song's facts, in English (Ultimate Guitar) and Portuguese (Cifra Club). */
const FACT_LABEL = /(Tuning|Key|Capo|Difficulty|Tempo|BPM|Tom|Afinação|Afinacao)\s*:/g;
const CIFRA_CAPO = /Capotraste\s+(?:na\s+)?(\d+)/i;

/** Page text around the song on Ultimate Guitar: buttons, counters, credits, autoscroll speed. */
const CHROME = [
	/^\s*\d[\d,.]*\s*views/i,
	/^\s*Speed\s*:/i,
	/^\s*\d+(\.\d+)?\s*$/,
	/^\s*(Tempo|Transpose|Autoscroll|Font|Chords|Strumming|Print|Edit|Official|Pro)\s*$/i,
	/^\s*Author\b/i,
];

/**
 * `Wonderwall Chords by Oasis`, `Official Wonderwall Chords by Oasis`, `Song Tab by Artist`,
 * `Song Ukulele Chords by Artist`: the title, the kind of page and the artist.
 */
const UG_TITLE =
	/^\s*(?:Official\s+)?(.+?)\s+((?:Ukulele\s+|Uke\s+)?(?:Chords|Tabs?)|Ukulele|Bass Tabs?|Guitar Pro|Power Tab)\s+by\s+(.+?)\s*$/i;
/** Cifra Club's title and artist, run together when copied: `Last KissPearl Jam`. */
const RUN_TOGETHER = /^(.*?[a-zß-ÿ0-9.!?'")\]])([A-ZÀ-Þ].*)$/;

interface Preamble {
	kept: string[];
	/** Where the song starts. */
	start: number;
	/** The line the title was read from, or -1. */
	titleLine: number;
	/** The kind of an Ultimate Guitar page, from its title: `Chords`, `Ukulele Chords`. */
	kind: string | null;
}

/**
 * Reads the lines before the song: the title, the facts and page text are taken out, anything
 * else is kept. The tuning is kept as written, to be read once the instrument is known.
 */
function readPreamble(lines: readonly string[], meta: Meta): Preamble {
	const kept: string[] = [];
	let titleLine = -1;
	let kind: string | null = null;
	let index = 0;
	for (; index < lines.length; index++) {
		const line = lines[index] ?? '';
		if (BLANK.test(line)) continue;
		if (readFacts(line, meta)) continue;
		if (CHROME.some((pattern) => pattern.test(line))) continue;
		if (isSongLine(line)) break;
		if (titleLine < 0) {
			titleLine = index;
			kind = readTitle(line, meta);
			continue;
		}
		kept.push(line);
	}
	return { kept, start: index, titleLine, kind };
}

function isSongLine(line: string): boolean {
	return HEADER.test(line) || sectionLabel(line) !== null || isTabLine(line) || isChordLine(line);
}

/** Reads the title and artist; returns the kind of an Ultimate Guitar page. */
function readTitle(line: string, meta: Meta): string | null {
	const text = line.replace(/\s*\(ver\.?\s*\d+\)/i, '').trim();
	const ug = UG_TITLE.exec(text);
	if (ug) {
		meta.title = ug[1]?.trim() || null;
		meta.artist = ug[3]?.trim() || null;
		return ug[2] ?? null;
	}
	const joined = RUN_TOGETHER.exec(text);
	meta.title = (joined ? joined[1] : text)?.trim() || null;
	meta.artist = joined?.[2]?.trim() || null;
	return null;
}

/** Reads the facts on a line, which may hold several: `Tuning: E A D G B EKey: F#mCapo: 2nd fret`. */
function readFacts(line: string, meta: Meta): boolean {
	const capo = CIFRA_CAPO.exec(line);
	if (capo) meta.capo = Number(capo[1]);

	const labels = [...line.matchAll(FACT_LABEL)];
	labels.forEach((label, index) => {
		const from = (label.index ?? 0) + label[0].length;
		const to = labels[index + 1]?.index ?? line.length;
		readFact(label[1] ?? '', line.slice(from, to).trim(), meta);
	});
	return labels.length > 0 || capo !== null;
}

function readFact(label: string, value: string, meta: Meta): void {
	if (value === '') return;
	switch (label.toLowerCase()) {
		case 'key':
		case 'tom':
			meta.key = value.split(/\s+/)[0] ?? null;
			break;
		case 'capo': {
			const fret = /\d+/.exec(value);
			if (fret) meta.capo = Number(fret[0]);
			else if (/\b(no|none|sem)\b/i.test(value)) meta.capo = 0;
			break;
		}
		case 'tuning':
		case 'afinação':
		case 'afinacao':
			meta.tuning = value;
			break;
		case 'difficulty':
			meta.difficulty = readDifficulty(value);
			break;
		case 'tempo':
		case 'bpm': {
			const bpm = /\d+(\.\d+)?/.exec(value);
			if (bpm) meta.tempo = Number(bpm[0]);
			break;
		}
	}
}

/** Portuguese tuning names, to the names the `tuning` property reads. */
const PORTUGUESE_TUNINGS: Record<string, string> = {
	'meio tom abaixo': 'half step down',
	'um tom abaixo': 'whole step down',
	padrão: 'standard',
	padrao: 'standard',
	normal: 'standard',
};

/**
 * A tuning as spaced notes, in string order, when it can be read; otherwise as written. Octaves
 * are kept when it has them, as low G does: `G3 C4 E4 A4`.
 */
export function readTuning(value: string, instrument: Instrument): string {
	const tuning = parseTuning(englishTuning(value), instrument);
	if (!tuning.valid) return value;
	const { notes, midi } = tuning;
	return notes.map((note, index) => (midi ? `${note}${octaveOf(note, midi[index] ?? 0)}` : note)).join(' ');
}

/** The octave a note is written with, from its MIDI number: `Cb4` is 59, so the flat counts. */
function octaveOf(note: string, midi: number): number {
	const accidental = note.endsWith('#') ? 1 : note.endsWith('b') ? -1 : 0;
	return Math.floor((midi - accidental) / 12) - 1;
}

function englishTuning(value: string): string {
	return PORTUGUESE_TUNINGS[value.toLowerCase()] ?? value;
}

// --- Instrument --------------------------------------------------------------------------------

/**
 * Words before an instrument's name that make it another instrument: a baritone ukulele, a bass
 * or tenor guitar. A name that holds the word counts for its own instrument (`tenor ukulele`,
 * `baritone ukulele`).
 */
const OTHER_INSTRUMENT = new Set(['baritone', 'bass', 'tenor', 'portuguese', 'steel', 'lap']);

/**
 * The instrument a paste names: by the kind of an Ultimate Guitar page (`Ukulele Chords`), else
 * by its tuning, else by the one instrument whose name is a word of the lines before the song.
 * Null when none or several are named.
 *
 * A tuning names the one instrument with a standard or named tuning of those notes (`G C E A`,
 * the ukulele, not a baritone ukulele tuned up a fourth), else the one instrument it reads on
 * (`Eb Ab Db Gb Bb Eb`).
 */
function namedInstrument(kind: string | null, tuning: string | null, preamble: readonly string[]): Instrument | null {
	if (kind !== null) {
		const found = instrumentsIn(kind);
		if (found.length === 1) return found[0] ?? null;
	}
	if (tuning !== null) {
		const named = tuningInstrument(tuning);
		if (named) return named;
	}
	const found = [...new Set(preamble.flatMap(instrumentsIn))];
	return found.length === 1 ? (found[0] ?? null) : null;
}

/**
 * The instrument a tuning names: the one instrument with a standard or named tuning of those
 * notes, else the one instrument it reads on. Null when none or several fit.
 */
export function tuningInstrument(tuning: string): Instrument | null {
	const value = englishTuning(tuning);
	const fits = INSTRUMENTS.filter((instrument) => parseTuning(value, instrument).valid);
	const known = fits.filter((instrument) => isKnownTuning(value, instrument));
	if (known.length === 1) return known[0] ?? null;
	if (fits.length === 1) return fits[0] ?? null;
	return null;
}

/** The instruments named in a text, by their ids and other names, as whole words. */
function instrumentsIn(text: string): Instrument[] {
	const words = nameKey(text.replace(/[^\p{L}\p{N}]+/gu, ' ')).split(' ');
	const found = new Set<Instrument>();
	for (const instrument of INSTRUMENTS) {
		for (const name of [instrument.id, ...instrument.aliases]) {
			const parts = name.split(' ');
			for (let at = 0; at + parts.length <= words.length; at++) {
				if (parts.some((part, offset) => words[at + offset] !== part)) continue;
				const before = words[at - 1];
				// `baritone ukulele` names the baritone, not the ukulele; `tenor ukulele` the ukulele.
				if (before !== undefined && OTHER_INSTRUMENT.has(before) && namedBy(`${before} ${name}`) !== instrument) continue;
				found.add(instrument);
			}
		}
	}
	return [...found];
}

/** True when the notes are the instrument's standard tuning or one of its named tunings. */
function isKnownTuning(value: string, instrument: Instrument): boolean {
	const tuning = parseTuning(value, instrument);
	if (!tuning.valid) return false;
	return Object.values(instrument.tunings).some((notes) => {
		const named = parseTuning(notes, instrument);
		return named.valid && named.offsets.every((offset, string) => offset === tuning.offsets[string]);
	});
}

/** The instrument with this id or other name, if any. */
function namedBy(name: string): Instrument | undefined {
	return INSTRUMENTS.find((instrument) => instrument.id === name || instrument.aliases.includes(name));
}

/** A difficulty as the `difficulty` property writes it: `beginner`, `intermediate`, `advanced`. */
export function readDifficulty(value: string): string {
	const word = value.toLowerCase();
	if (/novice|beginner|iniciante/.test(word)) return 'beginner';
	if (/intermediate|intermedi/.test(word)) return 'intermediate';
	if (/advanced|avançado|avancado/.test(word)) return 'advanced';
	return word;
}

// --- Sections ----------------------------------------------------------------------------------

/**
 * `[Intro] Am F Am F` becomes `[Intro]` and the chords: the parser reads the whole line as a chord
 * line. The header is replaced by spaces so the chord lines under it stay aligned, and a group of
 * chord lines on their own loses its common indent.
 */
function splitHeaderChords(lines: readonly string[]): string[] {
	const result: string[] = [];
	for (let index = 0; index < lines.length; index++) {
		const line = lines[index] ?? '';
		const match = /^(\s*)\[([^\]]+)\](.*)$/.exec(line);
		const name = match?.[2]?.trim() ?? '';
		const rest = match?.[3] ?? '';
		if (!match || rest.trim() === '' || isChordSymbol(name) || !isChordLine(rest)) {
			result.push(line);
			continue;
		}

		result.push(`[${name}]`);
		const group = [' '.repeat(line.length - rest.length) + rest];
		let next = index + 1;
		while (next < lines.length && isPlainChordLine(lines[next] ?? '')) group.push(lines[next++] ?? '');
		// Chords over lyrics keep their columns; chords on their own lose the common indent.
		const after = lines[next] ?? '';
		const overLyrics = !BLANK.test(after) && !HEADER.test(after) && !isTabLine(after);
		const indent = overLyrics ? 0 : Math.min(...group.map((text) => /^ */.exec(text)?.[0].length ?? 0));
		result.push(...group.map((text) => text.slice(indent)));
		index = next - 1;
	}
	return result;
}

function isPlainChordLine(line: string): boolean {
	return !BLANK.test(line) && !HEADER.test(line) && !isTabLine(line) && isChordLine(line);
}

/** First words of section labels such as `Intro:`, `Parte 1:`, `Refrão:`. */
const SECTION_WORDS = [
	'intro',
	'introdução',
	'introducao',
	'verse',
	'verso',
	'estrofe',
	'parte',
	'primeira parte',
	'segunda parte',
	'terceira parte',
	'chorus',
	'refrão',
	'refrao',
	'pré-refrão',
	'pre-refrão',
	'pre-refrao',
	'pre-chorus',
	'prechorus',
	'bridge',
	'ponte',
	'solo',
	'riff',
	'outro',
	'final',
	'interlude',
	'interlúdio',
	'instrumental',
	'coda',
	'hook',
];

/** The name of a section label line (`Refrão:` → `Refrão`), or null. */
function sectionLabel(line: string): string | null {
	const match = /^\s*([^\s:][^:]{0,30}?)\s*:\s*$/.exec(line);
	const name = match?.[1];
	return name && isSectionName(name) ? name : null;
}

/** Whether a text reads as a section name: a section word and at most two more words (`Verse 2`). */
export function isSectionName(name: string): boolean {
	const lower = name.trim().toLowerCase();
	return SECTION_WORDS.some((word) => {
		if (lower === word) return true;
		if (!lower.startsWith(`${word} `)) return false;
		return lower.slice(word.length).trim().split(/\s+/).length <= 2;
	});
}

/** `Intro:` alone on a line becomes the section `[Intro]`. */
function labelsToHeaders(lines: readonly string[]): string[] {
	return lines.map((line) => {
		const name = sectionLabel(line);
		return name === null ? line : `[${name}]`;
	});
}

// --- Directives and tab --------------------------------------------------------------------------

const DIRECTIVE_LIKE = /^\s*%[a-z]/;

/** A lyric line starting with `%` would read as a directive: `%t` forces it to stay text. */
export function escapeDirectives(lines: readonly string[]): string[] {
	return lines.map((line) => (DIRECTIVE_LIKE.test(line) ? `${line} %t` : line));
}

/** Each tab system, with the lines that touch it, becomes an `%ascii` box. */
function wrapTabs(lines: readonly string[]): string[] {
	const systems = findTabSystems(lines);
	const result: string[] = [];
	let index = 0;
	for (const { box } of systems) {
		result.push(...lines.slice(index, box.start), '%ascii', ...lines.slice(box.start, box.end), '%endascii');
		index = box.end;
	}
	result.push(...lines.slice(index));
	return result;
}

/** No blank lines at the start or end, and at most one in a row. */
export function collapseBlanks(lines: readonly string[]): string[] {
	const result: string[] = [];
	for (const line of lines) {
		const blank = BLANK.test(line);
		if (blank && (result.length === 0 || BLANK.test(result[result.length - 1] ?? ''))) continue;
		result.push(blank ? '' : line);
	}
	while (result.length > 0 && result[result.length - 1] === '') result.pop();
	return result;
}
