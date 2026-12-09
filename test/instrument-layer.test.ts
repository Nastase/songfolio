import { describe, expect, it } from 'vitest';
import { asciiToTex } from '../src/commands/import/asciiToTex';
import { transposeSong } from '../src/commands/transpose/edit';
import { findSongBlocks } from '../src/commands/songBlocks';
import type { Instrument } from '../src/model/instrument';
import { parseSong } from '../src/parser';
import { checkShapes, playableShapes } from '../src/parser/shape';
import { checkTuning, parseTuning } from '../src/parser/tuning';
import { describeVoicing, diagramWidth, DIAGRAM, layoutDiagram, stringNames } from '../src/render/header/diagramLayout';
import { chordLibrary } from '../src/render/header/library';
import { fromLibrary } from '../src/render/header/voicings';
import { buildTex, tuningTex } from '../src/render/tab/tex';

/** A made-up re-entrant 4-string instrument, so nothing below can lean on guitar. */
const FOUR: Instrument = {
	id: 'four',
	name: 'Four',
	aliases: [],
	strings: 4,
	standard: ['G', 'C', 'E', 'A'],
	standardMidi: [67, 60, 64, 69],
	tunings: { standard: 'G C E A', 'low g': 'G3 C4 E4 A4' },
	maxFret: 15,
	reentrant: true,
	carriesBass: true,
	stringOrder: 'G to A',
	tuningOrder: 'G to A',
	track: 'Four',
	exampleShape: 'C 0 0 0 3',
};

/** Three chords in the generated library format: frets, fingers, then barres (base 36). */
const DATA = ['C major 00030003', 'A minor 20002000', 'D major 222022202'];

const errorsOf = (source: string) => checkShapes(parseSong(source), FOUR).map((error) => error.message);

describe('a 4-string re-entrant instrument', () => {
	it('reads %shape lines with one fret per string', () => {
		const song = parseSong('%shape C 0003\n%shape Am 2 0 0 0\n');
		expect(errorsOf('%shape C 0003\n%shape Am 2 0 0 0\n')).toEqual([]);
		expect(playableShapes(song, FOUR).map((shape) => shape.frets)).toEqual([
			[0, 0, 0, 3],
			[2, 0, 0, 0],
		]);
	});

	it('reports shapes against its string count and highest fret', () => {
		expect(errorsOf('%shape C x32010')).toEqual(['Shape C has 6 strings; give 4, from G to A.']);
		expect(errorsOf('%shape C 0 0 0 16')).toEqual(['Shape C: fret 16 is too high; frets go up to 15.']);
		expect(errorsOf('%shape C 0 0 y 3')).toEqual(['Shape C: "y" is not a fret; use 0 to 15, or x for a muted string.']);
		expect(playableShapes(parseSong('%shape C x32010'), FOUR)).toEqual([]);
	});

	it('reads tunings against its standard, with octaves', () => {
		expect(parseTuning(null, FOUR)).toEqual({ valid: true, notes: ['G', 'C', 'E', 'A'], offsets: [0, 0, 0, 0], shift: 0 });
		expect(parseTuning('A D F# B', FOUR)).toMatchObject({ offsets: [2, 2, 2, 2], shift: 2 });
		expect(parseTuning('Low-G', FOUR)).toMatchObject({ notes: ['G', 'C', 'E', 'A'], shift: 0, midi: [55, 60, 64, 69] });
		expect(checkTuning(parseTuning('E A D G B E', FOUR), FOUR)).toEqual([
			{
				line: null,
				message:
					'Tuning E A D G B E is not 4 notes from G to A, such as G C E A; chord diagrams and tabs use standard tuning.',
			},
		]);
	});

	it('decodes library fingerings by its string count', () => {
		const library = chordLibrary(DATA, 4);
		expect(library.fingerings('C')).toEqual([{ frets: [0, 0, 0, 3], fingers: [0, 0, 0, 3], barres: [] }]);
		expect(library.fingerings('D')).toEqual([{ frets: [2, 2, 2, 0], fingers: [2, 2, 2, 0], barres: [2] }]);
		expect(library.fingerings('G')).toEqual([]);
		expect(library.entries().map((entry) => entry.symbol)).toEqual(['C', 'Am', 'D']);
	});

	it('lays out a diagram as wide as its strings, named without low and high', () => {
		const [d] = chordLibrary(DATA, 4).fingerings('D');
		const voicing = fromLibrary(d ?? { frets: [], fingers: [], barres: [] });
		expect(voicing.barres).toEqual([{ fret: 2, from: 0, to: 2 }]);
		expect(layoutDiagram(voicing).markers).toEqual([null, null, null, 'open']);
		expect(diagramWidth(4)).toBe(DIAGRAM.left + DIAGRAM.stringGap * 3 + DIAGRAM.right);
		expect(describeVoicing('D', voicing, stringNames(FOUR.standard, FOUR.reentrant))).toBe(
			'D: G fret 2, C fret 2, E fret 2, A open',
		);
	});

	it('writes a tab staff with its strings, octaves and track name', () => {
		expect(tuningTex(parseTuning(null, FOUR), FOUR)).toBe('\\tuning (A4 E4 C4 G4)');
		expect(tuningTex(parseTuning('low g', FOUR), FOUR)).toBe('\\tuning (A4 E4 C4 G3)');
		expect(tuningTex(parseTuning('A D F# B', FOUR), FOUR)).toBe('\\tuning (B4 F#4 D4 A4)');
		expect(buildTex(':8 0.1', parseTuning(null, FOUR), null, FOUR).tex.split('\n')[0]).toBe('\\track "Four"');
	});

	it('converts ascii tab with one line per string', () => {
		const tab = ['A|--3--|', 'E|--0--|', 'C|--0--|', 'G|--0--|'];
		expect(asciiToTex(tab, FOUR)).toMatchObject({ systems: 1, wrongStringCount: 0 });
		const six = ['e|--0--|', 'B|--1--|', 'G|--0--|', 'D|--2--|', 'A|--3--|', 'E|-----|'];
		expect(asciiToTex(six, FOUR)).toMatchObject({ systems: 0, wrongStringCount: 1 });
	});

	it('moves closed shapes up to its highest fret only', () => {
		const note = (frets: string) => ['```songsheet', `%shape D ${frets}`, 'D', 'la', '```'];
		const moved = (lines: string[], semitones: number) =>
			transposeSong(lines, findSongBlocks(lines, 'songsheet'), semitones, FOUR).lines;
		expect(moved(note('2 2 2 5'), 2)).toEqual(['```songsheet', '%shape E 4 4 4 7', 'E', 'la', '```']);
		expect(moved(note('12 12 12 14'), 2)).toEqual(['```songsheet', 'E', 'la', '```']);
	});
});
