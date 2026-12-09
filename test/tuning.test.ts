import { describe, expect, it } from 'vitest';
import { GUITAR, UKULELE } from '../src/model/instrument';
import { checkTuning, parseTuning } from '../src/parser/tuning';

const notesOf = (text: string | null) => {
	const tuning = parseTuning(text, GUITAR);
	return tuning.valid ? tuning.notes : null;
};

describe('tuning property', () => {
	it('is standard when empty', () => {
		for (const text of [null, '', '  ']) {
			expect(parseTuning(text, GUITAR)).toEqual({
				valid: true,
				notes: ['E', 'A', 'D', 'G', 'B', 'E'],
				offsets: [0, 0, 0, 0, 0, 0],
				shift: 0,
			});
		}
	});

	it('reads notes written together, or separated by spaces, commas or dashes', () => {
		const standard = ['E', 'A', 'D', 'G', 'B', 'E'];
		for (const text of ['EADGBE', 'E A D G B E', 'E,A,D,G,B,E', 'E-A-D-G-B-E', 'EADGBe', 'eadgbe']) {
			expect(notesOf(text)).toEqual(standard);
		}
	});

	it('reads sharps and flats, written together or apart', () => {
		const halfDown = ['Eb', 'Ab', 'Db', 'Gb', 'Bb', 'Eb'];
		expect(notesOf('Eb Ab Db Gb Bb Eb')).toEqual(halfDown);
		expect(notesOf('EbAbDbGbBbEb')).toEqual(halfDown);
		expect(notesOf('D# G# C# F# A# D#')).toEqual(['D#', 'G#', 'C#', 'F#', 'A#', 'D#']);
		expect(notesOf('E♭ A♭ D♭ G♭ B♭ E♭')).toEqual(halfDown);
	});

	it('reads b as the note B when a flat would not give 6 notes', () => {
		expect(notesOf('DADGbe')).toEqual(['D', 'A', 'D', 'G', 'B', 'E']);
	});

	it('ignores octaves', () => {
		expect(notesOf('E2 A2 D3 G3 B3 E4')).toEqual(['E', 'A', 'D', 'G', 'B', 'E']);
	});

	it('keeps octaves as MIDI notes when every note has one', () => {
		expect(parseTuning('E2 A2 D3 G3 B3 E4', GUITAR)).toMatchObject({ midi: [40, 45, 50, 55, 59, 64], shift: 0 });
		expect(parseTuning('D2A2D3G3B3E4', GUITAR)).toMatchObject({ midi: [38, 45, 50, 55, 59, 64] });
		expect(parseTuning('Cb3 A2 D3 G3 B#3 E4', GUITAR)).toMatchObject({ midi: [47, 45, 50, 55, 60, 64] });
		expect(parseTuning('E2 A D G B E', GUITAR)).not.toHaveProperty('midi');
	});

	it('reads common tuning names in any case', () => {
		expect(notesOf('Standard')).toEqual(['E', 'A', 'D', 'G', 'B', 'E']);
		expect(notesOf('drop D')).toEqual(['D', 'A', 'D', 'G', 'B', 'E']);
		expect(notesOf('Half-step down')).toEqual(['Eb', 'Ab', 'Db', 'Gb', 'Bb', 'Eb']);
		expect(notesOf('Open G')).toEqual(['D', 'G', 'D', 'G', 'B', 'D']);
	});

	it('gives the offset of each string from standard', () => {
		expect(parseTuning('D A D G B E', GUITAR)).toMatchObject({ offsets: [-2, 0, 0, 0, 0, 0], shift: null });
		expect(parseTuning('DADGAD', GUITAR)).toMatchObject({ offsets: [-2, 0, 0, 0, -2, -2], shift: null });
		expect(parseTuning('F A D G B E', GUITAR)).toMatchObject({ offsets: [1, 0, 0, 0, 0, 0] });
		expect(parseTuning('Bb A D G B E', GUITAR)).toMatchObject({ offsets: [-6, 0, 0, 0, 0, 0] });
	});

	it('gives a shift when every string moves by the same amount', () => {
		expect(parseTuning('Eb Ab Db Gb Bb Eb', GUITAR)).toMatchObject({ shift: -1 });
		expect(parseTuning('D G C F A D', GUITAR)).toMatchObject({ shift: -2 });
		expect(parseTuning('F Bb Eb Ab C F', GUITAR)).toMatchObject({ shift: 1 });
	});

	it('rejects anything that is not 6 notes', () => {
		for (const text of ['EADGB', 'E A D G B E A', 'EbAbDbGbBb', 'E A D G B H', 'banjo', 'E A D G B Ex']) {
			expect(parseTuning(text, GUITAR)).toEqual({ valid: false, text });
		}
	});

	it('reports an invalid tuning without a line number', () => {
		expect(checkTuning(parseTuning('EADGB', GUITAR), GUITAR)).toEqual([
			{
				line: null,
				message:
					'Tuning EADGB is not 6 notes from low to high, such as E A D G B E; chord diagrams and tabs use standard tuning.',
			},
		]);
		expect(checkTuning(parseTuning('DADGBE', GUITAR), GUITAR)).toEqual([]);
	});
});

describe('ukulele tuning', () => {
	const tuning = (text: string | null) => parseTuning(text, UKULELE);

	it('is G C E A, high G, when empty or standard', () => {
		const high = { valid: true, notes: ['G', 'C', 'E', 'A'], offsets: [0, 0, 0, 0], shift: 0 };
		expect(tuning(null)).toEqual(high);
		expect(tuning('standard')).toEqual(high);
		expect(tuning('High-G')).toEqual(high);
		expect(tuning('gcea')).toEqual(high);
	});

	it('keeps the low G an octave down, with the same chord shapes', () => {
		const low = { valid: true, notes: ['G', 'C', 'E', 'A'], offsets: [0, 0, 0, 0], shift: 0, midi: [55, 60, 64, 69] };
		expect(tuning('low g')).toEqual(low);
		expect(tuning('G3 C4 E4 A4')).toEqual(low);
	});

	it('reads D tuning as every string 2 semitones up', () => {
		expect(tuning('D tuning')).toEqual({
			valid: true,
			notes: ['A', 'D', 'F#', 'B'],
			offsets: [2, 2, 2, 2],
			shift: 2,
		});
	});

	it('names the strings from G to A when the tuning is not 4 notes', () => {
		expect(checkTuning(tuning('E A D G B E'), UKULELE)).toEqual([
			{
				line: null,
				message:
					'Tuning E A D G B E is not 4 notes from G to A, such as G C E A; chord diagrams and tabs use standard tuning.',
			},
		]);
		expect(tuning('drop d')).toEqual({ valid: false, text: 'drop d' });
	});
});
