/**
 * The fretted instruments a song can be for: string count, standard and named tunings, highest
 * fret, and how messages name the strings. Chord data is kept with the chord library
 * (`src/render/header/library.ts`), by instrument id.
 * Pure TypeScript: no Obsidian imports, so it can be unit-tested.
 *
 * Strings are always listed in diagram order, left to right, which is also the order of `%shape`
 * frets and `tuning` notes: low E to high E on guitar.
 */

import type { ParseError } from './song';

export interface Instrument {
	/** What the `instrument` property and the setting store, e.g. 'guitar'. */
	id: string;
	/** Shown in the header and the settings, e.g. 'Guitar'. */
	name: string;
	/** Other names accepted for the instrument, lower case, spaces between words. */
	aliases: readonly string[];
	strings: number;
	/** Standard tuning without octaves, in diagram order. */
	standard: readonly string[];
	/** Standard tuning as MIDI notes, in diagram order. */
	standardMidi: readonly number[];
	/** Tuning names people write instead of notes: lower case, spaces between words. */
	tunings: Readonly<Record<string, string>>;
	/** Highest fret a `%shape` may use. */
	maxFret: number;
	/** True when the strings do not go from low to high, as the high G of a ukulele. */
	reentrant: boolean;
	/**
	 * False when the instrument leaves the bass to others and its library has no slash chords:
	 * `D/F#` then shows the fingerings of D.
	 */
	carriesBass: boolean;
	/** The strings in diagram order, as messages name them: 'low E to high E'. */
	stringOrder: string;
	/** The notes of a tuning in diagram order, as messages name them: 'low to high'. */
	tuningOrder: string;
	/** The track name of a `%tab` staff (alphaTex `\track`). */
	track: string;
	/** The arguments of a `%shape` line for C, as messages give an example: 'C x 3 2 0 1 0'. */
	exampleShape: string;
}

export const GUITAR: Instrument = {
	id: 'guitar',
	name: 'Guitar',
	aliases: ['violão', 'violao'],
	strings: 6,
	standard: ['E', 'A', 'D', 'G', 'B', 'E'],
	standardMidi: [40, 45, 50, 55, 59, 64],
	tunings: {
		standard: 'E A D G B E',
		'e standard': 'E A D G B E',
		'drop d': 'D A D G B E',
		'half step down': 'Eb Ab Db Gb Bb Eb',
		'eb standard': 'Eb Ab Db Gb Bb Eb',
		'whole step down': 'D G C F A D',
		'd standard': 'D G C F A D',
		'open d': 'D A D F# A D',
		'open g': 'D G D G B D',
	},
	maxFret: 24,
	reentrant: false,
	carriesBass: true,
	stringOrder: 'low E to high E',
	tuningOrder: 'low to high',
	track: 'Guitar',
	exampleShape: 'C x 3 2 0 1 0',
};

/**
 * Soprano, concert and tenor ukulele: the same strings and chord shapes. The G string is re-entrant
 * (high, G4) unless the tuning gives it an octave lower (`low g`, G3); diagrams are the same
 * either way, and only a `%tab` staff sounds the octave.
 */
export const UKULELE: Instrument = {
	id: 'ukulele',
	name: 'Ukulele',
	aliases: ['uke', 'soprano ukulele', 'concert ukulele', 'tenor ukulele'],
	strings: 4,
	standard: ['G', 'C', 'E', 'A'],
	standardMidi: [67, 60, 64, 69],
	tunings: {
		standard: 'G C E A',
		'high g': 'G C E A',
		'low g': 'G3 C4 E4 A4',
		// Every string 2 semitones up: the shapes keep their names, and the header shows the sounding key.
		'd tuning': 'A D F# B',
	},
	maxFret: 19,
	reentrant: true,
	carriesBass: false,
	stringOrder: 'G to A',
	tuningOrder: 'G to A',
	track: 'Ukulele',
	exampleShape: 'C 0 0 0 3',
};

/**
 * The ukulele's intervals with every string a fifth lower, as the top four strings of a guitar.
 * Its library is the ukulele's with each chord name moved up a fifth.
 */
export const BARITONE_UKULELE: Instrument = {
	id: 'baritone ukulele',
	name: 'Baritone ukulele',
	aliases: ['baritone uke'],
	strings: 4,
	standard: ['D', 'G', 'B', 'E'],
	standardMidi: [50, 55, 59, 64],
	tunings: { standard: 'D G B E' },
	maxFret: 19,
	reentrant: false,
	carriesBass: false,
	stringOrder: 'low D to high E',
	tuningOrder: 'low to high',
	track: 'Baritone ukulele',
	exampleShape: 'C 2 0 1 0',
};

/**
 * The Brazilian cavaquinho, D G B D. It sounds an octave above the top four strings of a guitar
 * (chords-db writes D3, which only a `%tab` staff would hear).
 */
export const CAVAQUINHO: Instrument = {
	id: 'cavaquinho',
	name: 'Cavaquinho',
	aliases: ['cavaco'],
	strings: 4,
	standard: ['D', 'G', 'B', 'D'],
	standardMidi: [62, 67, 71, 74],
	tunings: {
		standard: 'D G B D',
		samba: 'D G B D',
		// Read as C4 G4 A4 D5: the C is the lowest string.
		portuguese: 'C G A D',
		portuguesa: 'C G A D',
	},
	maxFret: 17,
	reentrant: false,
	carriesBass: false,
	stringOrder: 'low D to high D',
	tuningOrder: 'low to high',
	track: 'Cavaquinho',
	exampleShape: 'C 2 0 1 2',
};

/** Every instrument, in the order the settings list them. */
export const INSTRUMENTS: readonly Instrument[] = [GUITAR, UKULELE, BARITONE_UKULELE, CAVAQUINHO];

/** A name as instruments and tunings are matched: any case, spaces and hyphens alike. */
export function nameKey(value: string): string {
	return value.trim().toLowerCase().replace(/[\s-]+/g, ' ');
}

/** The instrument with this id, or guitar. */
export function instrumentById(id: string): Instrument {
	return INSTRUMENTS.find((instrument) => instrument.id === id) ?? GUITAR;
}

export interface ResolvedInstrument {
	instrument: Instrument;
	/** Set for a value that names no instrument; the default instrument is used. */
	error: ParseError | null;
}

/**
 * Reads the `instrument` property: an instrument's id or one of its other names. Empty means the
 * default instrument, and so does a value that names none, with an error shown on the block.
 */
export function resolveInstrument(value: string | null, defaultId: string): ResolvedInstrument {
	const fallback = instrumentById(defaultId);
	const name = nameKey(value ?? '');
	if (name === '') return { instrument: fallback, error: null };
	const found = INSTRUMENTS.find((instrument) => instrument.id === name || instrument.aliases.includes(name));
	if (found) return { instrument: found, error: null };
	const known = INSTRUMENTS.map((instrument) => instrument.id);
	const list = known.length > 1 ? `${known.slice(0, -1).join(', ')} or ${known[known.length - 1]}` : known.join('');
	return {
		instrument: fallback,
		error: {
			line: null,
			message: `Instrument ${(value ?? '').trim()} is not known; use ${list}. The song is shown for ${fallback.id}.`,
		},
	};
}
