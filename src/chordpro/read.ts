/**
 * Reads ChordPro (R24): each song of a paste or file becomes the text of a songsheet block, chords
 * over lyrics, plus the properties found in it and what was left out.
 * Pure TypeScript: no Obsidian imports, so it can be unit-tested.
 *
 * ChordPro is an exchange format only: the result is songsheet text, read by the parser as any
 * other song. Reference: https://www.chordpro.org/chordpro/chordpro-directives/
 */

import { isTabLine } from '../commands/import/asciiTab';
import {
	cleanLines,
	collapseBlanks,
	isSectionName,
	readDifficulty,
	readTuning,
	tuningInstrument,
	type ImportedSong,
	type ImportOptions,
} from '../commands/import/convert';
import { GUITAR, INSTRUMENTS, nameKey, type Instrument } from '../model/instrument';
import { isChordLine } from '../parser';
import { readChord } from '../parser/chord';
import { keySpelling, transposeKey, type Spelling } from '../parser/key';
import { formatFrets, shapeErrors } from '../parser/shape';
import { transposeChord } from '../parser/transpose';
import { inlineToColumns } from './columns';
import { readDefinition } from './define';
import { SONGFOLIO_DIRECTIVES } from './write';

// --- What is left out ------------------------------------------------------------------------

/** Kinds of ChordPro content a song note has no place for. */
export type LeftOutKind =
	| 'formatting'
	| 'layout'
	| 'image'
	| 'abc'
	| 'ly'
	| 'svg'
	| 'custom'
	| 'unknown'
	| 'selector'
	| 'shapeMisfit'
	| 'shapeWithoutFrets'
	| 'shapeTransposed'
	| 'keyChange'
	| 'timeChange'
	| 'tempoChange';

/** How many of each kind were left out. */
export type LeftOut = Partial<Record<LeftOutKind, number>>;

const LEFT_OUT_NAMES: Record<LeftOutKind, readonly [string, string]> = {
	formatting: ['font, size or colour directive', 'font, size or colour directives'],
	layout: ['page layout directive', 'page layout directives'],
	image: ['image', 'images'],
	abc: ['ABC block', 'ABC blocks'],
	ly: ['LilyPond block', 'LilyPond blocks'],
	svg: ['SVG block', 'SVG blocks'],
	custom: ['custom directive', 'custom directives'],
	unknown: ['unknown directive', 'unknown directives'],
	selector: ['directive for another instrument or user', 'directives for another instrument or user'],
	shapeMisfit: ['chord shape that does not fit the instrument', 'chord shapes that do not fit the instrument'],
	shapeWithoutFrets: ['chord definition without frets', 'chord definitions without frets'],
	shapeTransposed: ['chord shape of the untransposed song', 'chord shapes of the untransposed song'],
	keyChange: ['key change', 'key changes'],
	timeChange: ['time signature change', 'time signature changes'],
	tempoChange: ['tempo change', 'tempo changes'],
};

/** `2 images, 1 key change`, in the order of the kinds; empty when nothing was left out. */
export function describeLeftOut(leftOut: LeftOut): string {
	return (Object.keys(LEFT_OUT_NAMES) as LeftOutKind[])
		.filter((kind) => (leftOut[kind] ?? 0) > 0)
		.map((kind) => {
			const count = leftOut[kind] ?? 0;
			const [one, many] = LEFT_OUT_NAMES[kind];
			return `${count} ${count === 1 ? one : many}`;
		})
		.join(', ');
}

/** The counts of several songs added up. */
export function totalLeftOut(all: readonly LeftOut[]): LeftOut {
	const total: LeftOut = {};
	for (const leftOut of all) {
		for (const [kind, count] of Object.entries(leftOut) as [LeftOutKind, number][]) {
			total[kind] = (total[kind] ?? 0) + count;
		}
	}
	return total;
}

// --- Directives --------------------------------------------------------------------------------

interface Directive {
	/** Full name, lower case: `start_of_chorus`, not `soc`. */
	name: string;
	/** The selector after a hyphen (`define-ukulele`), or null. */
	selector: string | null;
	/** True when the selector ends in `!`: the directive is for everyone else. */
	negated: boolean;
	/** The argument, after the colon or space; '' when there is none. */
	value: string;
}

/** `{name}`, `{name: value}`, `{name value}`, alone on a line. */
const DIRECTIVE_LINE = /^\s*\{\s*([A-Za-z_][\w!-]*)(?:\s*:\s*|\s+|(?=\s*\}))(.*?)\s*\}\s*$/;

const SHORT_NAMES: Record<string, string> = {
	t: 'title',
	st: 'subtitle',
	c: 'comment',
	ci: 'comment_italic',
	cb: 'comment_box',
	soc: 'start_of_chorus',
	eoc: 'end_of_chorus',
	sov: 'start_of_verse',
	eov: 'end_of_verse',
	sob: 'start_of_bridge',
	eob: 'end_of_bridge',
	sot: 'start_of_tab',
	eot: 'end_of_tab',
	sog: 'start_of_grid',
	eog: 'end_of_grid',
	ns: 'new_song',
	np: 'new_page',
	npp: 'new_physical_page',
	colb: 'column_break',
	col: 'columns',
	g: 'grid',
	ng: 'no_grid',
	tf: 'textfont',
	ts: 'textsize',
	cf: 'chordfont',
	cs: 'chordsize',
};

/** Metadata directives: `{title}`, `{artist}`… and `{meta: name value}`. */
const META = new Set([
	'title',
	'sorttitle',
	'subtitle',
	'artist',
	'sortartist',
	'composer',
	'lyricist',
	'arranger',
	'copyright',
	'album',
	'year',
	'key',
	'time',
	'tempo',
	'duration',
	'capo',
	'tag',
]);
const COMMENTS = new Set(['comment', 'comment_italic', 'comment_box', 'highlight']);
const LAYOUT = new Set([
	'new_page',
	'new_physical_page',
	'column_break',
	'columns',
	'pagetype',
	'diagrams',
	'grid',
	'no_grid',
	'titles',
]);
const FORMATTING = /^(text|chord|chorus|footer|grid|tab|label|toc|title)(font|size|colou?r)$/;
/** Environments whose content is not text: left out whole. */
const SKIPPED_ENVIRONMENTS = new Set(['abc', 'ly', 'svg']);
const OTHER = new Set(['new_song', 'define', 'chord', 'transpose', 'meta', 'chorus', 'image']);

function readDirective(line: string): Directive | null {
	const match = DIRECTIVE_LINE.exec(line);
	if (!match) return null;
	let raw = (match[1] ?? '').toLowerCase();
	let selector: string | null = null;
	let negated = false;
	const hyphen = raw.indexOf('-');
	if (hyphen > 0) {
		selector = raw.slice(hyphen + 1);
		raw = raw.slice(0, hyphen);
		if (selector.endsWith('!') || selector.startsWith('!')) {
			negated = true;
			selector = selector.replace(/^!|!$/g, '');
		}
	}
	const name = SHORT_NAMES[raw] ?? raw;
	return { name, selector, negated, value: (match[2] ?? '').trim() };
}

function isKnownDirective(name: string): boolean {
	return (
		META.has(name) ||
		COMMENTS.has(name) ||
		LAYOUT.has(name) ||
		OTHER.has(name) ||
		FORMATTING.test(name) ||
		/^(start|end)_of_\w+$/.test(name)
	);
}

/** A grid's shape, given in the older form `{start_of_grid: 1+4x4+1}`. */
const GRID_SHAPE = /^\d+(\+\d+)?(x\d+)?(\+\d+)?$/i;

/**
 * The environment label: `label="Verse 1"`, or the whole argument in the older form, without
 * markup (a label of `<img …/>` alone is none). A grid's older argument is its shape, unless it
 * reads as words (`{start_of_grid: Verse}`).
 */
function readLabel(value: string, grid = false): string | null {
	let label = value.trim();
	if (/\b\w+\s*=\s*["']/.test(label)) label = /\blabel\s*=\s*(["'])(.*?)\1/.exec(label)?.[2] ?? '';
	else if (grid && GRID_SHAPE.test(label)) label = '';
	return label.replace(/<[^>]*>/g, '').trim() || null;
}

/** The instrument a selector names, among Songfolio's: `ukulele`, `baritone_ukulele`. */
function selectorInstrument(selector: string): Instrument | null {
	const name = nameKey(selector.replace(/_/g, ' '));
	return INSTRUMENTS.find((instrument) => instrument.id === name || instrument.aliases.includes(name)) ?? null;
}

/**
 * Whether a directive applies to the song's instrument. A selector that names no instrument names
 * a user or a setting, which Songfolio does not have, so it does not match.
 */
function applies(directive: Directive, instrument: Instrument): boolean {
	if (directive.selector === null) return true;
	return (selectorInstrument(directive.selector) === instrument) !== directive.negated;
}

// --- Recognising ChordPro ------------------------------------------------------------------------

/** `[Am]` followed or preceded by a letter: an inline chord in a lyric. */
const INLINE_CHORD = /\[([^\]\s]+)\]/g;

/**
 * Whether a paste is ChordPro: it has a ChordPro directive line, or at least two lyric lines with
 * inline chords (`Swing [G]low`). A chord site's paste has neither.
 */
export function looksLikeChordPro(text: string): boolean {
	let inline = 0;
	for (const line of cleanLines(text)) {
		const directive = readDirective(line);
		if (directive && isKnownDirective(directive.name)) return true;
		const chords = [...line.matchAll(INLINE_CHORD)].filter((match) => readChord(match[1] ?? '') !== null);
		const lyric = line.replace(INLINE_CHORD, '').trim();
		if (chords.length > 0 && /\p{L}{2}/u.test(lyric)) inline++;
		if (inline >= 2) return true;
	}
	return false;
}

// --- Reading -----------------------------------------------------------------------------------

/** A song read from ChordPro, with what was left out of it. */
export type ChordProSong = ImportedSong & {
	leftOut: LeftOut;
	/** Its place among the text's songs, dropped ones counted: the key of `choices`. */
	index: number;
};

/** How to read ChordPro: the instrument as for `importSong`, and one chosen per song. */
export interface ChordProOptions extends ImportOptions {
	/** Instruments chosen for single songs, by `index`: used whatever the song names. */
	choices?: ReadonlyMap<number, Instrument>;
}

/**
 * Reads every song of a ChordPro text (songs are separated by `{new_song}`). Songs with neither
 * a title nor content are dropped.
 */
export function readChordPro(text: string, options: ChordProOptions = {}): ChordProSong[] {
	const songs: string[][] = [[]];
	for (const line of cleanLines(text)) {
		if (readDirective(line)?.name === 'new_song') songs.push([]);
		else songs[songs.length - 1]?.push(line);
	}
	return songs
		.map((lines, index) => {
			const choice = options.choices?.get(index);
			const read = readSong(lines, choice ? { instrument: choice, chosen: true } : options);
			return { ...read, index };
		})
		.filter((song) => song.title !== null || song.body !== '');
}

/**
 * The instrument a song is for: its `{meta: instrument}`, else the one its `{meta: tuning}`
 * names, else the one instrument its selectors name on `{define}` lines, else the one instrument with the string count of its `{define}`
 * lines. Null when none or several are named.
 */
function namedInstrument(lines: readonly string[]): Instrument | null {
	let meta: Instrument | null = null;
	let tuning: Instrument | null = null;
	const selected = new Set<Instrument>();
	const counts = new Set<number>();
	for (const line of lines) {
		const directive = readDirective(line);
		if (!directive) continue;
		if (directive.name === 'meta' && directive.selector === null) {
			const [name, ...rest] = directive.value.split(/\s+/);
			if (name?.toLowerCase() === 'instrument') meta ??= selectorInstrument(rest.join(' '));
			if (name?.toLowerCase() === 'tuning') tuning ??= tuningInstrument(rest.join(' '));
		}
		if (directive.name === 'define' || directive.name === 'chord') {
			if (directive.selector !== null) {
				const named = directive.negated ? null : selectorInstrument(directive.selector);
				if (named) selected.add(named);
			} else {
				const frets = readDefinition(directive.value)?.frets;
				if (frets) counts.add(frets.length);
			}
		}
	}
	if (meta) return meta;
	if (tuning) return tuning;
	if (selected.size === 1) return [...selected][0] ?? null;
	if (counts.size === 1) {
		const strings = [...counts][0];
		const fits = INSTRUMENTS.filter((instrument) => instrument.strings === strings);
		if (fits.length === 1) return fits[0] ?? null;
	}
	return null;
}

/** A section of the block being written. */
interface OpenSection {
	/** Index of its header line, or -1 for the song's start, which has none. */
	header: number;
	name: string;
	/** True for a name made up when the song gave none (`[Verse]` for `{start_of_verse}`). */
	generic: boolean;
	/** True once it holds a line other than a blank. */
	content: boolean;
}

/** An environment open at the current line. */
interface Environment {
	kind: 'text' | 'tab' | 'grid' | 'skip';
	/** True when the environment started its own section. */
	section: boolean;
}

const BLANK = /^\s*$/;
const DIRECTIVE_LIKE = /^\s*%[a-z]/;

/** A lyric line, with `%t` when the parser would otherwise read it as something else. */
function textLine(text: string): string {
	return isChordLine(text) || DIRECTIVE_LIKE.test(text) || isTabLine(text) ? `${text} %t` : text;
}

/** `[Verse 1]` as a header: brackets inside would end it early. */
function headerText(name: string): string {
	return name.replace(/\[/g, '(').replace(/\]/g, ')').trim();
}

function title(word: string): string {
	const text = word.replace(/_/g, ' ').trim();
	return text.charAt(0).toUpperCase() + text.slice(1);
}

function readSong(source: readonly string[], options: ImportOptions): Omit<ChordProSong, 'index'> {
	const named = namedInstrument(source);
	const fallback = options.instrument ?? GUITAR;
	const instrument = options.chosen ? fallback : (named ?? fallback);

	const leftOut: LeftOut = {};
	const leave = (kind: LeftOutKind): void => {
		leftOut[kind] = (leftOut[kind] ?? 0) + 1;
	};

	// Properties.
	let songTitle: string | null = null;
	const artists: string[] = [];
	const subtitles: string[] = [];
	let key: string | null = null;
	let capo: number | null = null;
	let tempo: number | null = null;
	let time: string | null = null;
	let duration: string | null = null;
	let tuning: string | null = null;
	let difficulty: string | null = null;
	const tags: string[] = [];
	const extra = new Map<string, string[]>();

	// Transposition: the semitones in effect, with earlier ones kept for `{transpose}` alone.
	const transposes: { semitones: number; spelling: Spelling | null }[] = [];
	let transposed = false;
	let firstChordShift: number | null = null;
	const shift = () => transposes[transposes.length - 1] ?? { semitones: 0, spelling: null };
	const chord = (text: string): string => {
		const { semitones, spelling } = shift();
		firstChordShift ??= semitones;
		if (semitones === 0) return text;
		const read = readChord(text);
		if (!read) return text;
		const spell = spelling ?? keySpelling(transposeKey(key, semitones)) ?? (semitones > 0 ? 'sharps' : 'flats');
		return transposeChord({ text, tonic: read.root, bass: read.bass }, semitones, spell);
	};

	// Shapes, by chord: a later definition replaces an earlier one, as in ChordPro.
	const shapes = new Map<string, (number | null)[]>();
	// Strumming patterns from a Songfolio export.
	const patterns: string[] = [];
	/**
	 * The section a Songfolio export named on the line before (`{x_songfolio_section: Intro}`): the
	 * comment or environment that follows gives its note after the name.
	 */
	let sectionNamed: string | null = null;
	/** `sectionNamed` as the line before left it: in effect for the current line. */
	let naming: string | null = null;

	// The block being written.
	const lines: string[] = [];
	let section: OpenSection = { header: -1, name: '', generic: true, content: false };
	let afterEnvironment = false;
	let environment: Environment | null = null;
	let chorusName = 'Chorus';
	/** Names of the sections that have content, lower case, to tell a repeat from a new section. */
	const filled = new Set<string>();

	/**
	 * Starts a section. A section with a header and nothing in it yet is reused: a name the song
	 * gives replaces a made-up one (`{start_of_verse}` then `{comment: Verse 2}`), and a made-up
	 * one keeps the given one (`{comment: Verse 2}` then `{start_of_verse}`).
	 */
	const header = (name: string, generic: boolean, note: string | null = null) => {
		afterEnvironment = false;
		const text = `[${headerText(name)}]${note ? ` ${note}` : ''}`;
		if (section.header >= 0 && !section.content) {
			if (!generic && (section.generic || section.name === name)) {
				lines[section.header] = text;
				section.name = name;
				section.generic = false;
				return;
			}
			if (generic && (!section.generic || section.name === name)) return;
		}
		if (lines.length > 0) lines.push('');
		section = { header: lines.length, name, generic, content: false };
		lines.push(text);
	};
	/** Lines of the song; after an environment, outside another, they start a verse. */
	const content = (...added: string[]) => {
		if (afterEnvironment && environment === null) header('Verse', true);
		lines.push(...added);
		section.content = true;
		filled.add(section.name.toLowerCase());
	};
	const close = () => {
		if (!environment) return;
		if (environment.kind === 'tab') lines.push('%endascii');
		if (environment.section) {
			afterEnvironment = true;
			lines.push('');
		}
		environment = null;
	};

	const meta = (name: string, value: string) => {
		if (value === '') return;
		switch (name) {
			case 'title':
				songTitle ??= value;
				break;
			case 'artist':
				artists.push(value);
				break;
			case 'subtitle':
				subtitles.push(value);
				break;
			case 'key':
				if (key === null) key = value;
				else leave('keyChange');
				break;
			case 'time':
				if (time === null) time = value;
				else leave('timeChange');
				break;
			case 'tempo': {
				const bpm = /\d+(\.\d+)?/.exec(value);
				if (tempo === null && bpm) tempo = Number(bpm[0]);
				else if (tempo !== null) leave('tempoChange');
				break;
			}
			case 'capo': {
				const fret = /\d+/.exec(value);
				if (fret) capo ??= Number(fret[0]);
				break;
			}
			case 'duration':
				duration ??= value;
				break;
			case 'instrument':
				break;
			case 'tuning':
				tuning ??= value;
				break;
			case 'difficulty':
				difficulty ??= readDifficulty(value);
				break;
			case 'tag':
				tags.push(value);
				break;
			case 'key_actual':
			case 'key_from':
				break;
			default:
				extra.set(name, [...(extra.get(name) ?? []), value]);
		}
	};

	/**
	 * A comment naming a section starts it (`{c: Verse 2}`); naming a section already sung, with
	 * no lines right after it, it repeats that section (`{c: Chorus}`, as Chord II writes it).
	 * Other comments become lines in parentheses. `next` is the song's next line, if any.
	 */
	const comment = (text: string, next: string | undefined) => {
		const name = text.replace(/:\s*$/, '').trim();
		if (environment?.kind === 'tab') {
			lines.push(text);
			return;
		}
		if (naming !== null && text.startsWith(naming)) {
			header(naming, false, text.slice(naming.length).trim() || null);
			return;
		}
		const alone = next === undefined || BLANK.test(next) || readDirective(next) !== null;
		if (isSectionName(name) && environment === null && alone && filled.has(name.toLowerCase())) {
			repeat(name);
			return;
		}
		if (isSectionName(name) && (environment === null || !section.content)) {
			header(name, false);
			return;
		}
		content(textLine(/^\(.*\)$/.test(text) ? text : `(${text})`));
	};

	/** A section sung again: its header with `(repeat)`, and what follows starts a verse. */
	const repeat = (name: string) => {
		close();
		header(name, false, '(repeat)');
		section.content = true;
		afterEnvironment = true;
	};

	const open = (kind: string, value: string) => {
		close();
		if (SKIPPED_ENVIRONMENTS.has(kind)) {
			leave(kind as LeftOutKind);
			environment = { kind: 'skip', section: false };
			return;
		}
		if (kind === 'textblock') {
			// Plain text, read as lyrics; a section of its own only after another environment.
			const own = afterEnvironment;
			if (own) header('Verse', true);
			environment = { kind: 'text', section: own };
			return;
		}
		// `{start_of_verse: 2}` is Verse 2.
		const given = readLabel(value, kind === 'grid');
		const label = given !== null && /^\d+\.?$/.test(given) ? `${title(kind)} ${given.replace('.', '')}` : given;
		if (kind === 'tab' || kind === 'grid') {
			const own = label !== null || afterEnvironment;
			if (label !== null) header(label, false);
			else if (afterEnvironment) header(title(kind), true);
			environment = { kind, section: own };
			if (kind === 'tab') lines.push('%ascii');
			section.content = true;
			return;
		}
		const name = label ?? title(kind);
		if (kind === 'chorus') chorusName = name;
		header(name, label === null);
		environment = { kind: 'text', section: true };
	};

	const directiveLine = (directive: Directive, next: string | undefined) => {
		const { name, value } = directive;
		if (!applies(directive, instrument)) {
			leave('selector');
			// An environment for someone else is left out whole.
			if (name.startsWith('start_of_')) {
				close();
				environment = { kind: 'skip', section: false };
			}
			return;
		}
		if (META.has(name)) return meta(name, value);
		if (name === 'meta') {
			const [metaName = '', ...rest] = value.split(/\s+/);
			return meta(metaName.toLowerCase(), rest.join(' ').trim());
		}
		if (COMMENTS.has(name)) return comment(value, next);
		if (name === 'define' || name === 'chord') {
			const definition = readDefinition(value);
			if (!definition) return;
			if (definition.frets) shapes.set(definition.chord, definition.frets);
			else leave('shapeWithoutFrets');
			return;
		}
		if (name === 'transpose') {
			const match = /^([+-]?\d+)\s*([sf])?$/i.exec(value);
			if (!match) transposes.pop();
			else {
				const semitones = Number(match[1]);
				const letter = match[2]?.toLowerCase();
				transposes.push({ semitones, spelling: letter === 's' ? 'sharps' : letter === 'f' ? 'flats' : null });
				if (semitones !== 0) transposed = true;
			}
			return;
		}
		if (name === 'chorus') return repeat(readLabel(value) ?? chorusName);
		const start = /^start_of_(\w+)$/.exec(name);
		if (start) {
			const kind = start[1] ?? '';
			const label = readLabel(value);
			if (naming !== null && label?.startsWith(naming)) {
				const note = label.slice(naming.length).trim();
				open(kind, naming);
				if (note !== '') lines[section.header] = `[${headerText(naming)}] ${note}`;
				return;
			}
			return open(kind, value);
		}
		if (/^end_of_\w+$/.test(name)) return close();
		if (name === 'image') return leave('image');
		if (LAYOUT.has(name)) return leave('layout');
		if (FORMATTING.test(name)) return leave('formatting');
		if (name === SONGFOLIO_DIRECTIVES.pattern) {
			if (value !== '') patterns.push(`%pattern ${value}`);
			return;
		}
		if (name === SONGFOLIO_DIRECTIVES.strum) {
			if (value !== '') content(`%strum ${value}`);
			return;
		}
		if (name === SONGFOLIO_DIRECTIVES.section) {
			if (value === '') return;
			close();
			header(value, false);
			sectionNamed = value;
			return;
		}
		if (name.startsWith('x_')) return leave('custom');
		leave('unknown');
	};

	/** The environment open now: changed by the directives, which TypeScript does not follow. */
	const current = (): Environment | null => environment;
	source.forEach((line, index) => {
		const directive = readDirective(line);
		const env = current();
		// A section named by a Songfolio export is given its note by the next line only.
		naming = sectionNamed;
		sectionNamed = null;
		if (directive && (env?.kind !== 'tab' || /^end_of_/.test(directive.name) || isKnownDirective(directive.name))) {
			directiveLine(directive, source.slice(index + 1).find((later) => !later.trimStart().startsWith('#')));
			return;
		}
		if (env?.kind === 'skip') return;
		if (env?.kind === 'tab') {
			lines.push(line);
			return;
		}
		if (line.trimStart().startsWith('#')) return;
		if (BLANK.test(line)) {
			lines.push('');
			return;
		}
		if (env?.kind === 'grid') {
			content(gridLine(line, chord));
			return;
		}
		const bare = /^\s*\[([^\]]+)\]\s*$/.exec(line)?.[1]?.trim();
		if (bare && !readChord(bare) && isSectionName(bare)) {
			header(bare, false);
			return;
		}
		const { chords, lyrics } = inlineToColumns(line, chord);
		const added: string[] = [];
		if (chords !== null) added.push(isChordLine(chords) ? chords : `${chords} %c`);
		if (lyrics !== null) added.push(textLine(lyrics));
		content(...added);
	});
	close();

	// Patterns and shapes go at the top of the block, shapes checked against the instrument.
	const shapeLines: string[] = [];
	for (const [name, frets] of shapes) {
		if (transposed) leave('shapeTransposed');
		else if (shapeErrors({ chord: name, frets, line: 0 }, instrument).length > 0) leave('shapeMisfit');
		else shapeLines.push(`%shape ${name} ${formatFrets(frets)}`);
	}

	const body = collapseBlanks([...patterns, ...shapeLines, '', ...lines]);
	const songKey = transposeKey(key, firstChordShift ?? shift().semitones) ?? key;
	const artist = artists.length > 0 ? artists.join(', ') : (subtitles.shift() ?? null);
	if (subtitles.length > 0) extra.set('subtitle', subtitles);

	return {
		title: songTitle,
		artist,
		key: songKey,
		capo,
		tuning: tuning === null ? null : readTuning(tuning, instrument),
		tempo,
		difficulty,
		time,
		duration,
		tags: tags.length > 0 ? tags.map((tag) => tag.trim().replace(/\s+/g, '-')) : null,
		extra: extraProperties(extra),
		named,
		instrument,
		body: body.length > 0 ? `${body.join('\n')}\n` : '',
		leftOut,
	};
}

/** Metadata Songfolio has no property for, as note properties: one value, or a list. */
function extraProperties(extra: ReadonlyMap<string, string[]>): Record<string, unknown> {
	const result: Record<string, unknown> = {};
	for (const [name, values] of extra) {
		const typed = values.map((value) => (name === 'year' && /^\d{4}$/.test(value) ? Number(value) : value));
		result[name] = typed.length === 1 ? typed[0] : typed;
	}
	return result;
}

/**
 * A grid line (`| Am . . . | C . . . |`) as a chord line: cells kept as written, chords moved by
 * `{transpose}`, several chords in a cell (`C~G`) apart, and `%c` so it always reads as chords.
 */
function gridLine(line: string, chord: (text: string) => string): string {
	const cells = line.replace(/\S+/g, (token) =>
		token
			.split('~')
			.map((part) => (readChord(part) ? chord(part) : part))
			.join(' '),
	);
	return `${cells.trimEnd()} %c`;
}
