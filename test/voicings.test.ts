import { describe, expect, it } from 'vitest';
import { BARITONE_UKULELE, CAVAQUINHO, GUITAR, UKULELE } from '../src/model/instrument';
import type { ChordShape } from '../src/model/song';
import { parseSong } from '../src/parser';
import { songChords } from '../src/parser/chords';
import { playableShapes } from '../src/parser/shape';
import { parseTuning } from '../src/parser/tuning';
import {
	chordDiagrams,
	fromLibrary,
	inferBarres,
	libraryInstrument,
	libraryVoicings,
	retune,
	shapeChoices,
	type Voicing,
} from '../src/render/header/voicings';

const standard = parseTuning(null, GUITAR);
const dropD = parseTuning('D A D G B E', GUITAR);

/** Frets as written in a `%shape` line, for short assertions. */
const text = (voicing: Voicing | null | undefined) =>
	voicing?.frets.map((fret) => (fret === null ? 'x' : String(fret))).join(' ');

const diagramsOf = (source: string, tuning = standard) => {
	const song = parseSong(source);
	return chordDiagrams(songChords(song), playableShapes(song, GUITAR), tuning, GUITAR);
};

describe('library fingerings', () => {
	it('finds the strings a barre spans', () => {
		const voicing = fromLibrary({
			frets: [null, 3, 5, 5, 5, 3],
			fingers: [0, 1, 2, 3, 4, 1],
			barres: [3],
		});
		expect(voicing).toEqual({
			frets: [null, 3, 5, 5, 5, 3],
			fingers: [0, 1, 2, 3, 4, 1],
			barres: [{ fret: 3, from: 1, to: 5 }],
		});
	});

	it('lists every fingering of a chord, the open one first', () => {
		const voicings = libraryVoicings('C', standard, GUITAR);
		expect(voicings.length).toBeGreaterThan(1);
		expect(text(voicings[0])).toBe('x 3 2 0 1 0');
		expect(voicings[0]?.fingers).toEqual([0, 3, 2, 0, 1, 0]);
	});

	it('finds chords by alias, enharmonic tonic and bass', () => {
		expect(text(libraryVoicings('Am', standard, GUITAR)[0])).toBe('x 0 2 2 1 0');
		expect(libraryVoicings('Db', standard, GUITAR).length).toBeGreaterThan(0);
		expect(text(libraryVoicings('G/B', standard, GUITAR)[0])).toBe('x 2 0 0 0 3');
	});

	it('has none for a chord missing from the library', () => {
		expect(libraryVoicings('C7/E', standard, GUITAR)).toEqual([]);
		expect(libraryVoicings('Hm', standard, GUITAR)).toEqual([]);
	});
});

describe('other tunings', () => {
	it('keeps the shapes when every string moves the same', () => {
		expect(libraryVoicings('G', parseTuning('Eb Ab Db Gb Bb Eb', GUITAR), GUITAR)).toEqual(libraryVoicings('G', standard, GUITAR));
	});

	it('uses standard shapes when the tuning cannot be read', () => {
		expect(libraryVoicings('G', parseTuning('banjo', GUITAR), GUITAR)).toEqual(libraryVoicings('G', standard, GUITAR));
	});

	it('moves each string by its offset: drop D plays the low string 2 frets higher', () => {
		expect(text(libraryVoicings('E', dropD, GUITAR)[0])).toBe('2 2 2 1 0 0');
		expect(text(libraryVoicings('G', dropD, GUITAR)[0])).toBe('5 2 0 0 0 3');
	});

	it('keeps a fingering whose moved strings are muted, finger numbers and all', () => {
		const [d] = libraryVoicings('D', dropD, GUITAR);
		expect(text(d)).toBe('x x 0 2 3 2');
		expect(d?.fingers).not.toBeNull();
	});

	it('drops finger numbers from a moved fingering', () => {
		expect(libraryVoicings('E', dropD, GUITAR)[0]?.fingers).toBeNull();
	});

	it('leaves out fingerings that become unplayable', () => {
		const moved = libraryVoicings('G', dropD, GUITAR);
		expect(moved.length).toBeLessThanOrEqual(libraryVoicings('G', standard, GUITAR).length);
		for (const voicing of moved) {
			const fretted = voicing.frets.filter((fret): fret is number => fret !== null && fret > 0);
			expect(Math.max(...fretted) - Math.min(...fretted)).toBeLessThan(4);
		}
	});

	it('rejects a fret below 0 or a span over 4 frets', () => {
		const open: Voicing = { frets: [0, 2, 2, 1, 0, 0], fingers: null, barres: [] };
		expect(retune(open, [1, 0, 0, 0, 0, 0])).toBeNull();
		const wide: Voicing = { frets: [3, 2, 0, 0, 0, 3], fingers: null, barres: [] };
		expect(retune(wide, [-3, 0, 0, 0, 0, 0])).toBeNull();
		expect(text(retune(wide, [-2, 0, 0, 0, 0, 0]))).toBe('5 2 0 0 0 3');
	});
});

describe('barres for hand-written shapes', () => {
	it('finds a barre held under higher frets', () => {
		expect(inferBarres([1, 3, 3, 2, 1, 1])).toEqual([{ fret: 1, from: 0, to: 5 }]);
		expect(inferBarres([null, 3, 5, 5, 5, 3])).toEqual([{ fret: 3, from: 1, to: 5 }]);
		expect(inferBarres([8, 10, 10, 9, 8, 8])).toEqual([{ fret: 8, from: 0, to: 5 }]);
	});

	it('finds none for single fingers, open or muted strings in between, or a flat row', () => {
		expect(inferBarres([null, null, 0, 2, 3, 1])).toEqual([]);
		expect(inferBarres([null, 0, 2, 2, 2, 0])).toEqual([]);
		expect(inferBarres([1, 3, 0, 2, 1, 1])).toEqual([]);
		expect(inferBarres([1, 3, null, 2, 1, 1])).toEqual([]);
	});
});

describe('chord diagrams', () => {
	it('shows the first library fingering of a chord without a %shape', () => {
		const [c] = diagramsOf('C\nla\n');
		expect(c).toMatchObject({ shape: null, index: 0 });
		expect(text(c?.shown)).toBe('x 3 2 0 1 0');
	});

	it('shows a %shape that is a library fingering with its fingers and barre', () => {
		const [c] = diagramsOf('%shape C x 3 5 5 5 3\nC\nla\n');
		expect(c?.index).toBeGreaterThan(0);
		expect(c?.shown?.fingers).not.toBeNull();
		expect(c?.shown?.barres).toEqual([{ fret: 3, from: 1, to: 5 }]);
		expect(c?.shape?.line).toBe(1);
	});

	it('shows any other %shape as written, without finger numbers', () => {
		const [c] = diagramsOf('%shape C x 3 2 0 1 3\nC\nla\n');
		expect(c).toMatchObject({ index: null, shown: { frets: [null, 3, 2, 0, 1, 3], fingers: null } });
		expect(c?.voicings.length).toBeGreaterThan(1);
	});

	it('draws a %shape as written in any tuning', () => {
		const [g] = diagramsOf('%shape G 3 2 0 0 0 3\nG\nla\n', dropD);
		expect(text(g?.shown)).toBe('3 2 0 0 0 3');
	});

	it('has nothing to show for a chord missing from the library, unless it has a %shape', () => {
		const [missing, shaped] = diagramsOf('%shape Cadd2/D# x 6 5 5 3 3\nC7/E Cadd2/D#\nla\n');
		expect(missing).toMatchObject({ voicings: [], shown: null, index: null, shape: null });
		expect(text(shaped?.shown)).toBe('x 6 5 5 3 3');
	});

	it('follows the order of the chords and ignores shapes for chords not in the song', () => {
		const shapes: ChordShape[] = [{ chord: 'F', frets: [1, 3, 3, 2, 1, 1], line: 1 }];
		const diagrams = chordDiagrams(songChords(parseSong('G C\nla\n')), shapes, standard, GUITAR);
		expect(diagrams.map((diagram) => diagram.chord.text)).toEqual(['G', 'C']);
		expect(diagrams.every((diagram) => diagram.shape === null)).toBe(true);
	});
});

describe('shape choices', () => {
	const choicesOf = (source: string, tuning = standard) => shapeChoices(diagramsOf(source, tuning)[0]!);

	it('offers every library fingering, the first as the default that removes the line', () => {
		const choices = choicesOf('C\nla\n');
		expect(choices.length).toBe(libraryVoicings('C', standard, GUITAR).length);
		expect(choices[0]).toMatchObject({ label: 'Default', frets: null, current: true });
		expect(choices[1]).toMatchObject({ label: null, current: false });
		expect(choices[1]?.frets).toEqual(choices[1]?.voicing.frets);
	});

	it('marks a %shape that is a library fingering as current', () => {
		const choices = choicesOf('%shape C x 3 5 5 5 3\nC\nla\n');
		expect(choices.filter((choice) => choice.current).map((choice) => choice.voicing.frets)).toEqual([
			[null, 3, 5, 5, 5, 3],
		]);
		expect(choices[0]?.current).toBe(false);
	});

	it('puts a hand-written %shape first, as the current one', () => {
		const choices = choicesOf('%shape C x 3 2 0 1 3\nC\nla\n');
		expect(choices[0]).toMatchObject({ label: 'Your shape', current: true, frets: [null, 3, 2, 0, 1, 3] });
		expect(choices[1]).toMatchObject({ label: 'Default', current: false });
	});

	it('offers a hand-written %shape and the default even when the library has one fingering', () => {
		const diagram = { ...diagramsOf('%shape C x 3 2 0 1 3\nC\nla\n')[0]! };
		diagram.voicings = diagram.voicings.slice(0, 1);
		expect(shapeChoices(diagram).map((choice) => choice.label)).toEqual(['Your shape', 'Default']);
	});

	it('offers nothing when there is nothing to choose between', () => {
		expect(choicesOf('C7/E\nla\n')).toEqual([]);
		expect(choicesOf('%shape C7/E x 6 5 5 3 3\nC7/E\nla\n')).toEqual([]);
		const single = { ...diagramsOf('C\nla\n')[0]! };
		single.voicings = single.voicings.slice(0, 1);
		expect(shapeChoices(single)).toEqual([]);
	});

	it('offers the fingerings moved to the tuning', () => {
		const choices = choicesOf('G\nla\n', dropD);
		expect(choices.map((choice) => choice.voicing)).toEqual(libraryVoicings('G', dropD, GUITAR));
	});
});

describe('library of a tuning', () => {
	const cavaquinho = (text: string | null) => parseTuning(text, CAVAQUINHO);

	it('is the instrument whose standard tuning has the same notes', () => {
		expect(libraryInstrument(cavaquinho('D G B E'), CAVAQUINHO)).toBe(BARITONE_UKULELE);
		expect(libraryVoicings('C', cavaquinho('D G B E'), CAVAQUINHO)).toEqual(libraryVoicings('C', parseTuning(null, BARITONE_UKULELE), BARITONE_UKULELE));
		expect(text(libraryVoicings('G', cavaquinho('D G B E'), CAVAQUINHO)[0])).toBe('0 0 0 3');
	});

	it("is the song's own instrument otherwise", () => {
		expect(libraryInstrument(cavaquinho(null), CAVAQUINHO)).toBe(CAVAQUINHO);
		expect(libraryInstrument(cavaquinho('portuguese'), CAVAQUINHO)).toBe(CAVAQUINHO);
		expect(libraryInstrument(cavaquinho('banjo'), CAVAQUINHO)).toBe(CAVAQUINHO);
		expect(libraryInstrument(dropD, GUITAR)).toBe(GUITAR);
		// A baritone tuned G C E A moves every string the same, so it keeps its own shapes.
		expect(libraryInstrument(parseTuning('G C E A', BARITONE_UKULELE), BARITONE_UKULELE)).toBe(BARITONE_UKULELE);
		expect(libraryInstrument(parseTuning('D tuning', UKULELE), UKULELE)).toBe(UKULELE);
	});

	it('retunes the cavaquinho shapes for the Portuguese tuning, C G A D', () => {
		// D G B D with the first and third strings a tone down: each played 2 frets higher.
		expect(text(libraryVoicings('C', cavaquinho('portuguese'), CAVAQUINHO)[0])).toBe('4 0 3 2');
	});
});
