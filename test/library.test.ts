import { describe, expect, it } from 'vitest';
import { BARITONE_UKULELE, CAVAQUINHO, GUITAR, INSTRUMENTS, UKULELE } from '../src/model/instrument';
import { libraryEntries, libraryFingerings } from '../src/render/header/library';

/** The first fingering's frets, as written in a `%shape` line. */
const first = (symbol: string) =>
	libraryFingerings(symbol, GUITAR)[0]?.frets.map((fret) => (fret === null ? 'x' : String(fret))).join(' ');

describe('library entries', () => {
	it.each(INSTRUMENTS)('reads every chord of the $id library', (instrument) => {
		const entries = libraryEntries(instrument);
		expect(entries.length).toBeGreaterThan(0);
		expect(entries.filter((entry) => entry.chord === null).map((entry) => entry.symbol)).toEqual([]);
	});

	it.each(INSTRUMENTS)('has no two $id chords with the same notes and bass, except for the spelling of the bass', (instrument) => {
		const seen = new Map<string, string>();
		const repeats: string[] = [];
		for (const { symbol, chord } of libraryEntries(instrument)) {
			if (!chord) continue;
			const key = `${chord.rootChroma}|${chord.tones}|${chord.bassChroma ?? ''}`;
			const earlier = seen.get(key);
			if (earlier && earlier.split('/')[1] === chord.bass) repeats.push(`${earlier} = ${symbol}`);
			if (!earlier) seen.set(key, symbol);
		}
		expect(repeats).toEqual([]);
	});

	it.each(INSTRUMENTS)('covers the 12 keys on $id', (instrument) => {
		expect(new Set(libraryEntries(instrument).map((entry) => entry.key)).size).toBe(12);
	});
});

describe('libraryFingerings', () => {
	it('decodes frets, fingers and barres, frets counted from the nut', () => {
		const [open, barre] = libraryFingerings('C', GUITAR);
		expect(open).toEqual({ frets: [null, 3, 2, 0, 1, 0], fingers: [0, 3, 2, 0, 1, 0], barres: [] });
		expect(barre).toEqual({ frets: [null, 3, 5, 5, 5, 3], fingers: [0, 1, 2, 3, 4, 1], barres: [3] });
	});

	it('reads frets above 9 and the thumb', () => {
		const high = libraryFingerings('C6', GUITAR).find((fingering) => fingering.fingers.includes('T'));
		expect(high).toEqual({ frets: [8, null, 10, 9, 10, 8], fingers: ['T', 0, 3, 2, 4, 1], barres: [] });
	});

	it('finds a chord however it is written, by its notes', () => {
		expect(first('D7(9)')).toBe(first('D9'));
		expect(first('Bm7(5-)')).toBe(first('Bm7b5'));
		expect(first('Bm7/b5')).toBe(first('Bm7b5'));
		expect(first('D7M')).toBe(first('Dmaj7'));
		expect(first('Csus')).toBe(first('Csus4'));
		expect(first('C4')).toBe(first('Csus4'));
		expect(first('Cmadd9')).toBe('x 3 1 0 3 3');
		expect(first('CMb5')).toBe(first('C(b5)'));
		expect(first('C(b5)')).toBe('x 3 4 5 5 0');
	});

	it('finds a root however it is spelled', () => {
		expect(first('Db')).toBe(first('C#'));
		expect(first('D#m')).toBe(first('Ebm'));
		expect(first('E♭m')).toBe(first('Ebm'));
		expect(first('Gb7')).toBe(first('F#7'));
	});

	it('finds slash chords by their bass, preferring the bass as written', () => {
		expect(first('C/E')).toBe('0 3 2 0 1 0');
		expect(first('G/B')).toBe('x 2 0 0 0 3');
		expect(first('E/G#')).toBe('x x x 1 0 0');
		expect(first('E/Ab')).toBe('x x 6 4 5 7');
	});

	it('finds a slash chord whose bass the library spells the other way', () => {
		expect(first('C/D#')).toBe(first('C/Eb'));
		expect(first('C/D#')).toBeDefined();
	});

	it('has nothing for a slash chord whose bass it lacks, rather than the chord alone', () => {
		expect(libraryFingerings('C7/E', GUITAR)).toEqual([]);
		expect(libraryFingerings('Amadd9/G', GUITAR)).toEqual([]);
	});

	it('has nothing for chords it lacks or text that is not a chord', () => {
		expect(libraryFingerings('Dmadd11', GUITAR)).toEqual([]);
		expect(libraryFingerings('Hm', GUITAR)).toEqual([]);
		expect(libraryFingerings('', GUITAR)).toEqual([]);
	});
});

describe('ukulele library', () => {
	const frets = (symbol: string) =>
		libraryFingerings(symbol, UKULELE).map((fingering) => fingering.frets.join(' '));

	it('gives 4 frets per fingering, from G to A', () => {
		expect(libraryFingerings('C', UKULELE)[0]).toEqual({ frets: [0, 0, 0, 3], fingers: [0, 0, 0, 3], barres: [] });
		expect(frets('Am')[0]).toBe('2 0 0 0');
		expect(frets('G7')[0]).toBe('0 2 1 2');
		expect(frets('F')[0]).toBe('2 0 1 0');
	});

	it('finds the ukulele suffixes the guitar library has not', () => {
		for (const symbol of ['C13b9', 'C7#9b13', 'C7b9#5', 'C7b9b13', 'Cm9b5']) {
			expect(frets(symbol).length, symbol).toBeGreaterThan(0);
			expect(libraryFingerings(symbol, GUITAR), symbol).toEqual([]);
		}
	});
});

describe('baritone ukulele library', () => {
	const frets = (symbol: string, instrument = BARITONE_UKULELE) =>
		libraryFingerings(symbol, instrument).map((fingering) => fingering.frets.join(' '));

	it('is the ukulele library with each chord a fifth higher', () => {
		// D G B E: the ukulele C shape is G, its F shape C, its G7 shape D7.
		expect(frets('G')[0]).toBe('0 0 0 3');
		expect(frets('C')[0]).toBe('2 0 1 0');
		expect(frets('D7')[0]).toBe('0 2 1 2');
		for (const [baritone, ukulele] of [['G', 'C'], ['Em', 'Am'], ['Bb7', 'Eb7'], ['F#m7b5', 'Bm7b5']] as const) {
			expect(frets(baritone), baritone).toEqual(frets(ukulele, UKULELE));
		}
	});
});

describe('cavaquinho library', () => {
	const frets = (symbol: string) => libraryFingerings(symbol, CAVAQUINHO).map((fingering) => fingering.frets.join(' '));

	it('gives 4 frets per fingering, from low D to high D', () => {
		expect(libraryFingerings('C', CAVAQUINHO)[0]).toEqual({ frets: [2, 0, 1, 2], fingers: [2, 0, 1, 3], barres: [] });
		expect(frets('G')[0]).toBe('0 0 0 0');
	});

	it('reads frets above 15', () => {
		expect(frets('Cdim7')).toContain('16 14 13 13');
	});

	it('has the 14 chord types of its data only', () => {
		expect(frets('C7(9)')).toEqual([]);
		expect(frets('Caug')).toEqual([]);
	});
});

describe('slash chords', () => {
	it('take the fingerings of the chord on an instrument that does not carry the bass', () => {
		for (const instrument of [UKULELE, BARITONE_UKULELE, CAVAQUINHO]) {
			expect(libraryFingerings('D/F#', instrument), instrument.id).toEqual(libraryFingerings('D', instrument));
			expect(libraryFingerings('Am7/G', instrument), instrument.id).toEqual(libraryFingerings('Am7', instrument));
		}
	});

	it('still need their bass on guitar', () => {
		expect(libraryFingerings('C7/E', GUITAR)).toEqual([]);
	});
});
