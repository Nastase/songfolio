import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { readChordPro } from '../src/chordpro/read';
import { texToAscii } from '../src/chordpro/texToAscii';
import { defineValue, environmentOf, joinSongs, writeChordPro } from '../src/chordpro/write';
import { readProperty } from '../src/commands/frontmatter';
import { findSongBlocks } from '../src/commands/songBlocks';
import { BARITONE_UKULELE, CAVAQUINHO, GUITAR, resolveInstrument, UKULELE, type Instrument } from '../src/model/instrument';
import type { Song, SongItem, SongMeta } from '../src/model/song';
import { parseSong } from '../src/parser';
import { readMeta } from '../src/parser/properties';
import { playableShapes } from '../src/parser/shape';
import { parseTuning } from '../src/parser/tuning';

const PROPERTIES = ['title', 'artist', 'instrument', 'key', 'capo', 'tuning', 'tempo', 'duration', 'time', 'difficulty'];

/** A song note: its properties and the text of each songsheet block. */
interface Note {
	name: string;
	meta: SongMeta;
	instrument: Instrument;
	blocks: string[];
}

function readNote(name: string, text: string): Note {
	const lines = text.split('\n');
	const frontmatter = Object.fromEntries(PROPERTIES.map((property) => [property, readProperty(lines, property)]));
	const meta = readMeta(frontmatter, name.replace(/\.md$/, ''));
	const { instrument } = resolveInstrument(meta.instrument, GUITAR.id);
	const blocks = findSongBlocks(lines, 'songsheet').map((block) => lines.slice(block.start + 1, block.end).join('\n'));
	return { name, meta, instrument, blocks };
}

function song(body: string, meta: Partial<SongMeta> = {}): string {
	return writeChordPro(parseSong(body), { ...EMPTY_META, ...meta }, GUITAR);
}

const EMPTY_META: SongMeta = {
	title: 'Song',
	artist: null,
	instrument: null,
	key: null,
	capo: null,
	tuning: null,
	tempo: null,
	duration: null,
	time: null,
	difficulty: null,
};

const vaultDir = new URL('../dev-vault/Songs/', import.meta.url);
const fixtureDir = new URL('./fixtures/', import.meta.url);
const notes: Note[] = [
	...readdirSync(vaultDir)
		.filter((name) => name.endsWith('.md'))
		.map((name) => readNote(name, readFileSync(new URL(encodeURIComponent(name), vaultDir), 'utf8'))),
	...readdirSync(fixtureDir)
		.filter((name) => name.endsWith('.songsheet'))
		.map((name) => ({
			name,
			meta: { ...EMPTY_META, title: name },
			instrument: GUITAR,
			blocks: [readFileSync(new URL(name, fixtureDir), 'utf8')],
		})),
];

// --- The model compared after a round trip ------------------------------------------------------

type Compared =
	| { kind: 'line'; chords: { text: string; col: number }[]; lyric: string | null }
	| { kind: 'blank' }
	| { kind: 'tab'; lines: string[] }
	| { kind: 'strum'; name: string; draw: boolean };

/**
 * What a round trip keeps of a song: chords at their columns over their lyric (a chord line over
 * a lyric line, or a lyric with inline chords), tab lines (a `%tab` as the ASCII tab it is
 * exported as), strumming, sections, patterns and shapes. Not kept: line numbers, runs of blank
 * lines, and whether a block was a `%tab` or how a chord line was marked.
 */
function compared(song: Song, tab: (source: string) => string[]) {
	const items = (list: readonly SongItem[]): Compared[] => {
		const result: Compared[] = [];
		for (let index = 0; index < list.length; index++) {
			const item = list[index] as SongItem;
			if (item.kind === 'blank') {
				if (result.length > 0 && result[result.length - 1]?.kind !== 'blank') result.push({ kind: 'blank' });
			} else if (item.kind === 'chords') {
				const next = list[index + 1];
				const lyric = next?.kind === 'lyrics' && next.inlineChords.length === 0 ? next.text : null;
				if (lyric !== null) index++;
				const chords = item.tokens.map((token) => ({
					text: token.kind === 'chord' ? token.chord.text : token.text,
					col: token.col,
				}));
				result.push({ kind: 'line', chords, lyric });
			} else if (item.kind === 'lyrics') {
				const chords = item.inlineChords.map((chord) => ({ text: chord.text, col: chord.col }));
				result.push({ kind: 'line', chords, lyric: item.text });
			} else if (item.kind === 'ascii') {
				result.push({ kind: 'tab', lines: item.lines.map((line) => line.trimEnd()) });
			} else if (item.kind === 'tab') {
				result.push({ kind: 'tab', lines: tab(item.source) });
			} else {
				result.push({ kind: 'strum', name: item.name, draw: item.draw });
			}
		}
		while (result[result.length - 1]?.kind === 'blank') result.pop();
		return result;
	};
	return {
		patterns: song.patterns.map(({ name, grid, slots, barLines }) => ({ name, grid, slots, barLines })),
		shapes: song.shapes.map(({ chord, frets }) => ({ chord, frets })),
		sections: song.sections
			.map((section) => ({
				name: section.name,
				note: section.note,
				strum: section.strum ? { name: section.strum.name, draw: section.strum.draw } : null,
				items: items(section.items),
			}))
			.filter((section) => section.name !== null || section.strum !== null || section.items.length > 0),
	};
}

describe('round trip (R26)', () => {
	it('gives back every dev-vault and fixture song, but the rhythm of %tab blocks', () => {
		expect(notes.length).toBeGreaterThan(15);
		for (const note of notes) {
			const tuning = parseTuning(note.meta.tuning, note.instrument);
			const tab = (source: string) => texToAscii(source, note.instrument, tuning);
			const songs = note.blocks.map((block) => parseSong(block));
			const text = joinSongs(songs.map((block) => writeChordPro(block, note.meta, note.instrument)));
			const read = readChordPro(text, { instrument: GUITAR });
			expect(read.length, note.name).toBe(songs.length);
			read.forEach((imported, index) => {
				const original = songs[index] as Song;
				const back = parseSong(imported.body);
				// Shapes that do not fit the instrument (the "Syntax errors" song) are left out on import.
				const kept = { ...original, shapes: playableShapes(original, note.instrument) };
				expect(compared(back, tab), `${note.name}, song ${index + 1}`).toEqual(compared(kept, tab));
				expect(imported.instrument, note.name).toBe(note.instrument);
				const misfits = original.shapes.length - kept.shapes.length;
				expect(imported.leftOut, note.name).toEqual(misfits > 0 ? { shapeMisfit: misfits } : {});
				const { meta } = note;
				expect(imported, note.name).toMatchObject({
					title: meta.title,
					artist: meta.artist,
					key: meta.key,
					capo: meta.capo,
					tempo: meta.tempo,
					time: meta.time,
					difficulty: meta.difficulty,
				});
				if (meta.tuning !== null) {
					expect(parseTuning(imported.tuning, note.instrument), note.name).toEqual(tuning);
				}
				if (meta.duration !== null) {
					expect(imported.duration, note.name).not.toBeNull();
				}
				if (original.errors.length === 0) expect(back.errors, note.name).toEqual([]);
			});
		}
	});
});

describe('writeChordPro (R25)', () => {
	it('writes the properties, shapes and patterns at the top', () => {
		const body = '%pattern A 8: d.d. dudu\n%shape C x32010\n%shape Bm 7 9 9 7 7 7\n\n[Verse]\nC\nHello';
		const meta = { artist: 'Me', key: 'C', capo: 2, tempo: 90, time: '3/4', duration: 225, tuning: 'Drop D', difficulty: 'beginner' };
		expect(song(body, meta)).toBe(
			[
				'{title: Song}',
				'{artist: Me}',
				'{key: C}',
				'{capo: 2}',
				'{tempo: 90}',
				'{time: 3/4}',
				'{duration: 3:45}',
				'{meta: instrument guitar}',
				'{meta: tuning Drop D}',
				'{meta: difficulty beginner}',
				'{define: C base-fret 1 frets x 3 2 0 1 0}',
				'{define: Bm base-fret 7 frets 1 3 3 1 1 1}',
				'{x_songfolio_pattern: A 8: d.d. dudu}',
				'',
				'{start_of_verse: Verse}',
				'[C]Hello',
				'{end_of_verse}',
				'',
			].join('\n'),
		);
	});

	it('names the instrument of shapes on other instruments', () => {
		const text = writeChordPro(parseSong('%shape C 0003\n[Verse]\nC\nHi'), EMPTY_META, UKULELE);
		expect(text).toContain('{meta: instrument ukulele}');
		expect(text).toContain('{define-ukulele: C base-fret 1 frets 0 0 0 3}');
		expect(writeChordPro(parseSong('%shape C 0003'), EMPTY_META, BARITONE_UKULELE)).toContain(
			'{define-baritone_ukulele: C',
		);
		expect(writeChordPro(parseSong('%shape C 0003'), EMPTY_META, CAVAQUINHO)).toContain('{define-cavaquinho: C');
	});

	it('puts chords at their columns, past the end of the lyric too', () => {
		expect(song('C       G\nSwing low,\n    Am\nhi')).toContain('[C]Swing lo[G]w,\nhi  [Am]');
		expect(song('C       G\nSwing')).toContain('[C]Swing   [G]');
	});

	it('writes chord-only lines with their spacing, and other words as annotations', () => {
		// Brackets take no room in ChordPro: G/ stands at column 4, as in the source.
		expect(song('[Intro]\nC   G/  | Am x4\n\n[Verse]\nC\nHi')).toContain('[C]    [*G/]    [*|]  [Am]   [*x4]');
		expect(song('[Intro]\nN.C.  C')).toContain('[*N.C.]      [C]');
	});

	it('keeps inline chords, and turns brackets in a lyric into parentheses', () => {
		expect(song('[Verse]\nSwing [G]low, sweet [D]chariot')).toContain('Swing [G]low, sweet [D]chariot');
		expect(song('[Verse]\nOne (more) time [x2] %t')).toContain('One (more) time (x2)');
	});

	it('writes verse, chorus and bridge as environments, other sections as comments', () => {
		const text = song('[Intro]\nC G\n\n[Refrão]\nC\nLa\n\n[Ponte]\nG\nLa\n\n[Solo] (fast)\nC G');
		expect(text).toContain('{x_songfolio_section: Intro}\n{comment: Intro}\n[C]  [G]');
		expect(text).toContain('{start_of_chorus: Refrão}\n[C]La\n{end_of_chorus}');
		expect(text).toContain('{start_of_bridge: Ponte}\n[G]La\n{end_of_bridge}');
		expect(text).toContain('{x_songfolio_section: Solo}\n{comment: Solo (fast)}\n[C]  [G]');
	});

	it('marks the name of an environment with a note', () => {
		expect(song('[Verse 2] (softly)\nC\nLa')).toContain(
			'{x_songfolio_section: Verse 2}\n{start_of_verse: Verse 2 (softly)}\n[C]La\n{end_of_verse}',
		);
	});

	it('writes an empty repeated chorus as {chorus}, and a section of one tab as a labelled tab', () => {
		const text = song('[Chorus]\nC\nLa\n\n[Chorus] (repeat)\n\n[Solo]\n%ascii\ne|--3--|\n%endascii');
		expect(text).toContain('{end_of_chorus}\n\n{chorus: Chorus}\n\n{start_of_tab: Solo}\ne|--3--|\n{end_of_tab}');
	});

	it('writes a verse holding a tab as a comment section, so the tab does not end it', () => {
		const text = song('[Verse]\nC\nLa\n%ascii\ne|--3--|\n%endascii\nG\nLo');
		expect(text).toContain(
			'{x_songfolio_section: Verse}\n{comment: Verse}\n[C]La\n{start_of_tab}\ne|--3--|\n{end_of_tab}\n[G]Lo',
		);
	});

	it('keeps the beats of a %tab that gives no notes as written', () => {
		expect(song('[Solo]\n%tab\n\\ts 3 4\n%endtab')).toContain('{start_of_tab: Solo}\n\\ts 3 4\n{end_of_tab}');
	});

	it('separates the songs of a note with {new_song}', () => {
		const text = joinSongs([song('C\nOne', { title: 'One' }), song('G\nTwo', { title: 'Two' })]);
		expect(text).toContain('[C]One\n\n{new_song}\n\n{title: Two}');
		expect(readChordPro(text).map((read) => read.title)).toEqual(['One', 'Two']);
	});
});

describe('defineValue', () => {
	it('starts the diagram at the first fret while the shape fits in four frets', () => {
		expect(defineValue('G', [3, 2, 0, 0, 0, 3])).toBe('G base-fret 1 frets 3 2 0 0 0 3');
		expect(defineValue('D', [null, null, 0, 2, 3, 2])).toBe('D base-fret 1 frets x x 0 2 3 2');
	});

	it('starts at the lowest fretted note further up the neck', () => {
		expect(defineValue('A', [5, 7, 7, 6, 5, 5])).toBe('A base-fret 5 frets 1 3 3 2 1 1');
		expect(defineValue('E', [0, 7, 9, 9, 9, 0])).toBe('E base-fret 7 frets 0 1 3 3 3 0');
	});
});

describe('environmentOf', () => {
	it('reads verse, chorus and bridge names in English and Portuguese', () => {
		expect(['Verse', 'Verse 2', 'Verso', 'Estrofe 1', 'Chorus', 'Refrão', 'Refrao', 'Bridge', 'Ponte'].map(environmentOf)).toEqual(
			['verse', 'verse', 'verse', 'verse', 'chorus', 'chorus', 'chorus', 'bridge', 'bridge'],
		);
		expect(['Intro', 'Pre-chorus', 'Solo', 'Chorus of the long night ahead'].map(environmentOf)).toEqual([
			null,
			null,
			null,
			null,
		]);
	});
});

describe('texToAscii', () => {
	const standard = parseTuning(null, GUITAR);
	const ascii = (source: string, instrument = GUITAR, tuning = standard) => texToAscii(source, instrument, tuning);

	it('writes one column per beat, bars kept, chord names above', () => {
		expect(ascii(':8 0.5{ch "Am"} 2.4 | :4 (0.6 3.1){ch "E7"} r')).toEqual([
			'   Am    E7',
			'e|-----|-3---|',
			'B|-----|-----|',
			'G|-----|-----|',
			'D|---2-|-----|',
			'A|-0---|-----|',
			'E|-----|-0---|',
		]);
	});

	it('widens a beat for a two-digit fret and keeps chord names apart', () => {
		expect(ascii(':16 12.1{ch "Cmaj7"} 3.2{ch "G"}')).toEqual([
			'   Cmaj7 G',
			'e|-12------|',
			'B|-------3-|',
			'G|---------|',
			'D|---------|',
			'A|---------|',
			'E|---------|',
		]);
	});

	it('draws hammer-ons, pull-offs, slides and dead notes, and repeats beats', () => {
		const lines = ascii('5.3{h} 7.3{p} 5.3{sl} 9.3 x.6 0.1*3');
		expect(lines[2]).toBe('G|-5h-7p-5/-9---------|');
		expect(lines[5]).toBe('E|------------x-------|');
		expect(lines[0]).toBe('e|--------------0-0-0-|');
	});

	it('skips metadata, comments and durations', () => {
		expect(ascii('\\ts 3 4 \\section "A" // first\n:4 0.1 /* two */ 1.1.8')).toEqual(ascii('0.1 1.1'));
	});

	it('starts a system at each source line that starts a bar', () => {
		const lines = ascii('0.1 |\n1.1 |\n2.1 3.1\n4.1');
		expect(lines.filter((line) => line.startsWith('e|'))).toEqual(['e|-0-|', 'e|-1-|', 'e|-2-3-4-|']);
		expect(lines.filter((line) => line === '')).toHaveLength(2);
	});

	it('names the strings by the tuning, top string first', () => {
		const uke = ascii('0.1 0.4', UKULELE, parseTuning(null, UKULELE)).map((line) => line.slice(0, 2));
		expect(uke).toEqual(['A|', 'E|', 'C|', 'G|']);
		const dropD = ascii('0.1', GUITAR, parseTuning('Drop D', GUITAR)).map((line) => line.slice(0, 2));
		expect(dropD).toEqual(['E|', 'B|', 'G|', 'D|', 'A|', 'D|']);
		const halfDown = ascii('0.1', GUITAR, parseTuning('Eb Ab Db Gb Bb Eb', GUITAR)).map((line) => line.slice(0, 3));
		expect(halfDown).toEqual(['eb|', 'Bb|', 'Gb|', 'Db|', 'Ab|', 'Eb|']);
	});

	it('gives nothing for beats without notes', () => {
		expect(ascii('\\ts 3 4')).toEqual([]);
		expect(ascii(':4 r r')).toEqual([]);
	});
});

describe('reading an export back', () => {
	it('reads the section names and notes Songfolio marks', () => {
		const text = [
			'{x_songfolio_section: Intro}',
			'{comment: Intro (piano)}',
			'[C]',
			'{x_songfolio_section: Verse 1}',
			'{start_of_verse: Verse 1 x2}',
			'[G]La',
			'{end_of_verse}',
			'{x_songfolio_section: Solo riff}',
			'{comment: Solo riff}',
			'[Am]',
		].join('\n');
		expect(readChordPro(text)[0]?.body).toBe('[Intro] (piano)\nC\n\n[Verse 1] x2\nG\nLa\n\n[Solo riff]\nAm\n');
	});

	it('reads patterns and strums, and still leaves out other custom directives', () => {
		const [read] = readChordPro('{x_songfolio_pattern: A 8: d.d. dudu}\n{x_other: 1}\n{start_of_verse}\n{x_songfolio_strum: A}\n[C]La\n{end_of_verse}');
		expect(read?.body).toBe('%pattern A 8: d.d. dudu\n\n[Verse]\n%strum A\nC\nLa\n');
		expect(read?.leftOut).toEqual({ custom: 1 });
	});

	it('reads a comment as a comment when the marked name is not its start', () => {
		const [read] = readChordPro('{x_songfolio_section: Intro}\n{comment: Softly}\n[C]La');
		expect(read?.body).toBe('[Intro]\n(Softly)\nC\nLa\n');
	});
});
