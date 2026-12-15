import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { inlineToColumns } from '../src/chordpro/columns';
import { readDefinition } from '../src/chordpro/define';
import { describeLeftOut, looksLikeChordPro, readChordPro, totalLeftOut } from '../src/chordpro/read';
import { BARITONE_UKULELE, CAVAQUINHO, GUITAR, UKULELE } from '../src/model/instrument';
import { parseSong } from '../src/parser';
import { readChord } from '../src/parser/chord';
import { checkShapes } from '../src/parser/shape';

const fixtureDir = new URL('./fixtures/chordpro/', import.meta.url);
const privateDir = new URL('./fixtures/private/chordpro/', import.meta.url);
const read = (dir: URL, name: string) => readFileSync(new URL(name, dir), 'utf8');

const DIRECTIVE = /^\s*\{\s*([\w!-]+)/;
const SKIPPED = /^(start_of|end_of)_(tab|grid|abc|ly|svg)|^(sot|eot|sog|eog)$/;

/** The songs of a ChordPro text, as lines, split at `{new_song}`. */
function songSources(text: string): string[][] {
	const songs: string[][] = [[]];
	for (const line of text.replace(/\r\n?/g, '\n').split('\n')) {
		const name = DIRECTIVE.exec(line)?.[1]?.toLowerCase();
		if (name === 'new_song' || name === 'ns') songs.push([]);
		else songs[songs.length - 1]?.push(line);
	}
	return songs;
}

/** The lyrics of a ChordPro song, letters only: no chords, directives, comments, tab or grid. */
function sourceLyrics(lines: readonly string[]): string {
	let skip = false;
	const kept: string[] = [];
	for (const line of lines) {
		const name = DIRECTIVE.exec(line)?.[1]?.toLowerCase().replace(/-.*$/, '');
		if (name !== undefined && /\}\s*$/.test(line)) {
			if (SKIPPED.test(name)) skip = name.startsWith('start') || name === 'sot' || name === 'sog';
			continue;
		}
		if (skip || line.trimStart().startsWith('#')) continue;
		const bare = /^\s*\[([^\]]+)\]\s*$/.exec(line)?.[1];
		if (bare && !readChord(bare.trim())) continue;
		kept.push(line.replace(/\[[^\]]*\]/g, ''));
	}
	return kept.join('').replace(/\s+/g, '');
}

/** The chords of a ChordPro song in order, inline and in grids. */
function sourceChords(lines: readonly string[]): string[] {
	let grid = false;
	const chords: string[] = [];
	for (const line of lines) {
		const name = DIRECTIVE.exec(line)?.[1]?.toLowerCase();
		if (name === 'start_of_grid' || name === 'sog') grid = true;
		if (name === 'end_of_grid' || name === 'eog') grid = false;
		if (name !== undefined || line.trimStart().startsWith('#')) continue;
		if (grid) chords.push(...line.split(/[\s~]+/).filter((token) => readChord(token) !== null));
		else {
			for (const match of line.matchAll(/\[([^\]*][^\]]*)\]/g)) {
				const text = (match[1] ?? '').trim();
				if (readChord(text)) chords.push(text);
			}
		}
	}
	return chords;
}

/** The lyrics of a song block, letters only, without the `(comment)` lines the reader adds. */
function blockLyrics(body: string): string {
	return parseSong(body)
		.sections.flatMap((section) => section.items)
		.flatMap((item) => (item.kind === 'lyrics' && !/^\s*\(.*\)$/.test(item.text) ? [item.text] : []))
		.join('')
		.replace(/\s+/g, '');
}

function blockChords(body: string): string[] {
	return parseSong(body)
		.sections.flatMap((section) => section.items)
		.flatMap((item) => (item.kind === 'chords' ? item.tokens : []))
		.flatMap((token) => (token.kind === 'chord' ? [token.text] : []));
}

/** No parser or shape errors, and every lyric letter and chord kept, in order. */
function expectSongKept(source: readonly string[], song: ReturnType<typeof readChordPro>[number], transposed = false) {
	expect(parseSong(song.body).errors).toEqual([]);
	expect(checkShapes(parseSong(song.body), song.instrument)).toEqual([]);
	expect(blockLyrics(song.body)).toBe(sourceLyrics(source));
	if (!transposed) expect(blockChords(song.body)).toEqual(sourceChords(source));
}

describe('fixtures', () => {
	it('reads environments, comments, shapes, a repeated chorus and a tab', () => {
		const input = read(fixtureDir, 'swing-low.cho');
		const [song, ...rest] = readChordPro(input);
		expect(rest).toEqual([]);
		expect(song).toMatchObject({
			title: 'Swing Low, Sweet Chariot',
			artist: 'Traditional',
			key: 'D',
			tempo: 72,
			time: '4/4',
			named: GUITAR,
			instrument: GUITAR,
			extra: { composer: 'Wallace Willis' },
			leftOut: { formatting: 1, layout: 1, image: 1 },
		});
		expect(song?.body).toBe(read(fixtureDir, 'swing-low.songsheet'));
		if (song) expectSongKept(songSources(input)[0] ?? [], song);
	});

	it('reads selectors, a grid, tags and the tuning of a ukulele song', () => {
		const input = read(fixtureDir, 'oh-susanna.cho');
		const [song] = readChordPro(input);
		expect(song).toMatchObject({
			title: 'Oh! Susanna',
			artist: 'Stephen Foster',
			key: 'C',
			tuning: 'G C E A',
			difficulty: 'beginner',
			tags: ['Folk', 'Campfire-songs'],
			extra: { year: 1848 },
			named: UKULELE,
			instrument: UKULELE,
			leftOut: { custom: 1, selector: 2 },
		});
		expect(song?.body).toBe(read(fixtureDir, 'oh-susanna.songsheet'));
		if (song) expectSongKept(songSources(input)[0] ?? [], song);
	});

	it('makes one song per {new_song}, transposing and naming the instrument', () => {
		const input = read(fixtureDir, 'songbook.cho');
		const songs = readChordPro(input);
		const sources = songSources(input);
		expect(songs.map((song) => song.title)).toEqual(['Amazing Grace', 'Home on the Range', 'Down in the Valley']);
		expect(songs[0]).toMatchObject({
			artist: 'John Newton',
			key: 'F',
			time: '3/4',
			leftOut: { abc: 1, keyChange: 1, shapeTransposed: 1 },
		});
		expect(songs[1]).toMatchObject({ artist: 'Brewster M. Higley', capo: 2, named: CAVAQUINHO, leftOut: {} });
		expect(songs[2]).toMatchObject({ artist: null, named: null, instrument: GUITAR, leftOut: { shapeMisfit: 1 } });
		songs.forEach((song, index) => {
			expect(song.body).toBe(read(fixtureDir, `songbook-${index + 1}.songsheet`));
			expectSongKept(sources[index] ?? [], song, index === 0);
		});
		expect(describeLeftOut(totalLeftOut(songs.map((song) => song.leftOut)))).toBe(
			'1 ABC block, 1 chord shape that does not fit the instrument, 1 chord shape of the untransposed song, 1 key change',
		);
	});

	it('reads each song for the instrument chosen for it, by its place in the text', () => {
		const input = `{t: Empty}\n{new_song}\n{new_song}\n${read(fixtureDir, 'songbook.cho')}`;
		const songs = readChordPro(input, { instrument: UKULELE, choices: new Map([[3, GUITAR], [4, UKULELE]]) });
		expect(songs.map((song) => [song.index, song.instrument.id])).toEqual([
			[0, 'ukulele'],
			[2, 'guitar'],
			[3, 'guitar'],
			[4, 'ukulele'],
		]);
		// Unchosen songs keep the instrument they name (a six-string {define}) or the default; a
		// choice wins over the one the song names, and its shapes are checked against it.
		expect(songs[2]).toMatchObject({ named: CAVAQUINHO, tuning: null });
		expect(songs[3]?.leftOut).toEqual({});
		expect(songs[3]?.body).toContain('%shape G 0 0 0 0');
	});
});

describe('inlineToColumns', () => {
	it('puts chords over their syllables', () => {
		expect(inlineToColumns('Swing [D]low, sweet [G]chari[D]ot')).toEqual({
			chords: '      D          G    D',
			lyrics: 'Swing low, sweet chariot',
		});
	});

	it('pads the lyric where chords would touch', () => {
		expect(inlineToColumns('[Am7]A[D]men')).toEqual({ chords: 'Am7 D', lyrics: 'A   men' });
		expect(inlineToColumns('[C]a[G]b[F]c')).toEqual({ chords: 'C G F', lyrics: 'a b c' });
	});

	it('reads chord-only lines and chords past the lyric', () => {
		expect(inlineToColumns('[C] [G]   [Am]')).toEqual({ chords: 'C G  Am', lyrics: null });
		expect(inlineToColumns('home[G][D]')).toEqual({ chords: '    G D', lyrics: 'home' });
	});

	it('writes annotations as words and rewrites chords', () => {
		expect(inlineToColumns('[*Rit.]la [C]la', (chord) => `${chord}7`)).toEqual({
			chords: 'Rit. C7',
			lyrics: 'la   la',
		});
	});

	it('leaves a line without chords as it is', () => {
		expect(inlineToColumns('  just words')).toEqual({ chords: null, lyrics: '  just words' });
	});
});

describe('readDefinition', () => {
	it('reads absolute frets from base-fret', () => {
		expect(readDefinition('Am base-fret 1 frets x 0 2 2 1 0')).toEqual({ chord: 'Am', frets: [null, 0, 2, 2, 1, 0] });
		expect(readDefinition('Bb base-fret 6 frets 1 3 3 2 1 1 fingers 1 3 4 2 1 1')).toEqual({
			chord: 'Bb',
			frets: [6, 8, 8, 7, 6, 6],
		});
	});

	it('reads x, N and -1 as muted strings', () => {
		expect(readDefinition('D frets X N -1 2 3 2')?.frets).toEqual([null, null, null, 2, 3, 2]);
	});

	it('reads the form without keywords', () => {
		expect(readDefinition('G7 1 3 2 0 0 0 1')?.frets).toEqual([3, 2, 0, 0, 0, 1]);
	});

	it('gives no frets for copies and keyboard chords', () => {
		expect(readDefinition('Bb7 copy A7')).toEqual({ chord: 'Bb7', frets: null });
		expect(readDefinition('C keys 0 4 7')).toEqual({ chord: 'C', frets: null });
		expect(readDefinition('')).toBeNull();
	});
});

describe('looksLikeChordPro', () => {
	it('recognises directives and inline chords', () => {
		expect(looksLikeChordPro('{title: A song}\nla la')).toBe(true);
		expect(looksLikeChordPro('{soc}\nla')).toBe(true);
		expect(looksLikeChordPro('Swing [D]low, sweet [G]chariot\nComin\' for to carry me [A7]home')).toBe(true);
	});

	it('does not take chord site pastes or a single inline chord for ChordPro', () => {
		expect(looksLikeChordPro('Hello [G]world')).toBe(false);
		expect(looksLikeChordPro('[Verse]\nC   G\nla la\n[Chorus]\nAm\nla')).toBe(false);
		const ug = new URL('./fixtures/ug/', import.meta.url);
		for (const name of readdirSync(ug).filter((file) => file.endsWith('.txt'))) {
			expect(looksLikeChordPro(read(ug, name)), name).toBe(false);
		}
	});
});

describe('readChordPro', () => {
	const song = (...lines: string[]) => readChordPro(lines.join('\n'))[0];

	it('reads directive names in any case, short forms and the colon left out', () => {
		expect(song('{T Hello}', '{ST:World}', '{KEY: Am}', 'la')).toMatchObject({ title: 'Hello', artist: 'World', key: 'Am' });
	});

	it('keeps the artist and writes other subtitles as a property', () => {
		expect(song('{title: A}', '{artist: B}', '{subtitle: Live}', 'la')).toMatchObject({
			artist: 'B',
			extra: { subtitle: 'Live' },
		});
	});

	it('reads properties from {meta}, in either form', () => {
		expect(
			song('{meta: instrument baritone ukulele}', '{meta album Greatest}', '{meta: composer A}', '{meta: composer B}', 'la'),
		).toMatchObject({ instrument: BARITONE_UKULELE, extra: { album: 'Greatest', composer: ['A', 'B'] } });
	});

	it('names the instrument from the string count of its shapes when only one has it', () => {
		expect(song('{define: C frets x 3 2 0 1 0}', '[C]la')?.named).toBe(GUITAR);
		expect(song('{define: C frets 0 0 0 3}', '[C]la')?.named).toBeNull();
	});

	it('lets the chosen instrument win, and checks shapes against it', () => {
		const chosen = readChordPro('{meta: instrument guitar}\n{define: C frets 0 0 0 3}\n[C]la', {
			instrument: UKULELE,
			chosen: true,
		})[0];
		expect(chosen?.instrument).toBe(UKULELE);
		expect(chosen?.body).toBe('%shape C 0 0 0 3\n\nC\nla\n');
	});

	it('reads negated selectors', () => {
		expect(song('{comment-guitar!: Not on guitar}', '{comment-ukulele!: Not on ukulele}', 'la')?.body).toBe(
			'(Not on ukulele)\nla\n',
		);
	});

	it('leaves out an environment for another instrument whole', () => {
		const result = song('{start_of_verse-ukulele}', '[C]uke', '{end_of_verse}', 'la');
		expect(result?.body).toBe('la\n');
		expect(result?.leftOut).toEqual({ selector: 1 });
	});

	it('transposes with sharps or flats as asked, and cancels', () => {
		expect(song('{transpose: 1}', '[C]a [F]b')?.body).toBe('C# F#\na  b\n');
		expect(song('{transpose: 1f}', '[C]a [F]b')?.body).toBe('Db Gb\na  b\n');
		expect(song('{transpose: 2}', '[C]a', '{transpose}', '[C]b')?.body).toBe('D\na\nC\nb\n');
	});

	it('spells transposed chords as the transposed key does', () => {
		expect(song('{key: C}', '{transpose: 5}', '[C]a [Bb]b')).toMatchObject({ key: 'F', body: 'F Eb\na b\n' });
	});

	it('turns section names in comments into headers, others into lines', () => {
		expect(song('{c: Intro:}', '[G]la', '{c: Repeat x2}', '{ci: (quietly)}')?.body).toBe(
			'[Intro]\nG\nla\n(Repeat x2)\n(quietly)\n',
		);
	});

	it('lets a comment name an environment that has no label', () => {
		expect(song('{sov}', '{c: Verse 2}', 'la', '{eov}')?.body).toBe('[Verse 2]\nla\n');
		expect(song('{c: Verse 2}', '{sov}', 'la', '{eov}')?.body).toBe('[Verse 2]\nla\n');
		expect(song('{start_of_verse label="Verse 3"}', 'la', '{eov}')?.body).toBe('[Verse 3]\nla\n');
	});

	it('repeats a section a comment names again with nothing after it', () => {
		expect(song('{soc}', 'la', '{eoc}', '', '{c: Chorus}', '', 'lo', '{c:Chorus}')?.body).toBe(
			'[Chorus]\nla\n\n[Chorus] (repeat)\n\n[Verse]\nlo\n\n[Chorus] (repeat)\n',
		);
		// Followed by its lines, the comment starts the section again.
		expect(song('{c: Chorus}', 'la', '', '{c: Chorus}', 'la')?.body).toBe('[Chorus]\nla\n\n[Chorus]\nla\n');
	});

	it('reads a text block as lyrics', () => {
		expect(song('{sov}', '[C]la', '{eov}', '{start_of_textblock align="right"}', 'lo', '{end_of_textblock}')?.body).toBe(
			'[Verse]\nC\nla\n\n[Verse]\nlo\n',
		);
	});

	it('reads labels without markup, numbers as the environment and the grid label of the older form', () => {
		expect(song(`{start_of_verse label="<img src='a.jpg'/>"}`, 'la', '{eov}')?.body).toBe('[Verse]\nla\n');
		expect(song('{start_of_verse: label="<b>Verse</b> 2"}', 'la', '{eov}')?.body).toBe('[Verse 2]\nla\n');
		expect(song('{start_of_chorus: 2.}', 'la', '{eoc}')?.body).toBe('[Chorus 2]\nla\n');
		expect(song('{start_of_grid: Intro}', '| C |', '{eog}')?.body).toBe('[Intro]\n| C | %c\n');
		expect(song('{start_of_grid: 1+4x4+1}', '| C |', '{eog}')?.body).toBe('| C | %c\n');
	});

	it('names custom environments after their kind', () => {
		expect(song('{start_of_pre_chorus}', 'la', '{end_of_pre_chorus}')?.body).toBe('[Pre chorus]\nla\n');
	});

	it('starts a verse for lines after an environment', () => {
		expect(song('{soc}', 'la', '{eoc}', 'lo')?.body).toBe('[Chorus]\nla\n\n[Verse]\nlo\n');
	});

	it('keeps a lyric that would read as chords or a directive as text', () => {
		expect(song('A', '%tab', '[C]la')?.body).toBe('A %t\n%tab %t\nC\nla\n');
	});

	it('marks a chord line the parser would not read as chords', () => {
		expect(song('[*Slowly] [*with] [*feeling] [C]')?.body).toBe('Slowly with feeling C %c\n');
	});

	it('drops # comment lines and songs with nothing in them', () => {
		expect(readChordPro('# just a note\n{new_song}\n{t: Real}\nla').map((each) => each.title)).toEqual(['Real']);
	});

	it('closes an environment left open', () => {
		expect(song('{sot}', 'e|--3--|')?.body).toBe('%ascii\ne|--3--|\n%endascii\n');
	});

	it('counts what is left out by kind', () => {
		const result = song('{tf: Times}', '{chordcolour: red}', '{np}', '{columns: 2}', '{x_app: 1}', '{whatever}', 'la');
		expect(describeLeftOut(result?.leftOut ?? {})).toBe(
			'2 font, size or colour directives, 2 page layout directives, 1 custom directive, 1 unknown directive',
		);
	});
});

describe.skipIf(!existsSync(privateDir))('private ChordPro files', () => {
	const names = existsSync(privateDir)
		? readdirSync(privateDir).filter((name) => /\.(cho|chordpro|chopro|crd|pro|txt)$/i.test(name))
		: [];
	const expected = existsSync(new URL('expected.json', privateDir))
		? (JSON.parse(read(privateDir, 'expected.json')) as Record<string, Record<string, unknown>[]>)
		: {};

	it.each(names)('%s imports without errors, losing nothing', async (name) => {
		const input = read(privateDir, name);
		const songs = readChordPro(input);
		const sources = songSources(input).filter((lines) => readChordPro(lines.join('\n')).length > 0);
		expect(songs.length).toBe(sources.length);
		const base = name.replace(/\.\w+$/, '');
		for (const [index, song] of songs.entries()) {
			expectSongKept(sources[index] ?? [], song, /\{transpose/i.test(input));
			const meta = expected[base]?.[index];
			if (meta) expect(song).toMatchObject(meta);
			await expect(song.body).toMatchFileSnapshot(
				`./fixtures/private/chordpro/__snapshots__/${base}${songs.length > 1 ? `-${index + 1}` : ''}.songsheet`,
			);
		}
	});
});
