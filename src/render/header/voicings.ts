/**
 * Fingerings for the chord diagrams (R4): from a `%shape` line or the chord library, moved to
 * the song's tuning.
 * Pure: no Obsidian imports, unit-tested.
 */

import { INSTRUMENTS, type Instrument } from '../../model/instrument';
import type { ChordShape, ChordSymbol } from '../../model/song';
import { noteChroma } from '../../parser/note';
import type { Tuning } from '../../parser/tuning';
import { libraryFingerings, type Finger, type LibraryFingering } from './library';

/** Frets a hand can cover: a library shape moved to another tuning must still fit. */
const HAND_SPAN = 4;

/** A finger held across strings at one fret. Strings count from 0, the leftmost (low E on guitar). */
export interface Barre {
	fret: number;
	from: number;
	to: number;
}

/** One way to play a chord. */
export interface Voicing {
	/** One per string, in diagram order: the fret, 0 for open, null for muted. */
	frets: (number | null)[];
	/** Finger per string (1 index to 4 little, `T` thumb, 0 none); null when not known. */
	fingers: Finger[] | null;
	barres: Barre[];
}

export interface ChordDiagram {
	chord: ChordSymbol;
	/** The library's fingerings, in its order, moved to the song's tuning. Empty when none. */
	voicings: Voicing[];
	/** The fingering shown; null when there is none (a placeholder is drawn). */
	shown: Voicing | null;
	/** The `%shape` line of the chord, when it has one. */
	shape: ChordShape | null;
	/** Where `shown` is in `voicings`; null for a `%shape` that is not one of them. */
	index: number | null;
}

/**
 * Diagrams for the given chords: a chord's `%shape` when it has one, otherwise the library's
 * first fingering. With a tuning that does not move every string the same (drop D), library
 * fingerings move string by string and those that become unplayable are left out. `%shape`
 * lines are always drawn as written.
 */
export function chordDiagrams(
	chords: readonly ChordSymbol[],
	shapes: readonly ChordShape[],
	tuning: Tuning,
	instrument: Instrument,
): ChordDiagram[] {
	const shapesByChord = new Map(shapes.map((shape) => [shape.chord, shape]));
	return chords.map((chord) => {
		const voicings = libraryVoicings(chord.text, tuning, instrument);
		const shape = shapesByChord.get(chord.text) ?? null;
		if (!shape) return { chord, voicings, shape, shown: voicings[0] ?? null, index: voicings[0] ? 0 : null };

		const index = voicings.findIndex((voicing) => sameFrets(voicing.frets, shape.frets));
		const shown = voicings[index] ?? { frets: shape.frets, fingers: null, barres: inferBarres(shape.frets) };
		return { chord, voicings, shape, shown, index: index >= 0 ? index : null };
	});
}

/**
 * The instrument whose library a tuning uses: another instrument with as many strings whose
 * standard tuning has the same notes, string by string (a cavaquinho in D G B E plays the
 * baritone ukulele's shapes), else the song's own.
 */
export function libraryInstrument(tuning: Tuning, instrument: Instrument): Instrument {
	// Standard, a tuning that moves every string the same, and one that cannot be read keep the
	// instrument's shapes.
	if (!tuning.valid || tuning.shift !== null) return instrument;
	const notes = tuning.notes.map((note) => noteChroma(note));
	return (
		INSTRUMENTS.find(
			(other) =>
				other.strings === instrument.strings &&
				other.standard.every((note, string) => noteChroma(note) === notes[string]),
		) ?? instrument
	);
}

/** The instrument's library fingerings of a chord, moved to the tuning. Empty when it has none. */
export function libraryVoicings(symbol: string, tuning: Tuning, instrument: Instrument): Voicing[] {
	const source = libraryInstrument(tuning, instrument);
	const voicings = libraryFingerings(symbol, source).map(fromLibrary);
	// A tuning that moves every string the same keeps the shapes; one that cannot be read
	// counts as standard.
	if (source !== instrument || !tuning.valid || tuning.shift !== null) return voicings;
	return voicings
		.map((voicing) => retune(voicing, tuning.offsets))
		.filter((voicing): voicing is Voicing => voicing !== null);
}

/** A library fingering, with each barre spanning the strings from the first to the last on its fret. */
export function fromLibrary(fingering: LibraryFingering): Voicing {
	const { frets } = fingering;
	const barres = fingering.barres.flatMap((fret): Barre[] => {
		const from = frets.indexOf(fret);
		const to = frets.lastIndexOf(fret);
		return from >= 0 && to > from ? [{ fret, from, to }] : [];
	});
	return { frets: [...frets], fingers: [...fingering.fingers], barres };
}

/**
 * Moves a standard-tuning fingering to another tuning, string by string: a string tuned 2
 * semitones down is played 2 frets higher. Null when the result is unplayable: a fret below 0,
 * or fretted notes over more than 4 frets. The moved fingering loses its finger numbers.
 */
export function retune(voicing: Voicing, offsets: readonly number[]): Voicing | null {
	const frets = voicing.frets.map((fret, string) => (fret === null ? null : fret - (offsets[string] ?? 0)));
	if (sameFrets(frets, voicing.frets)) return voicing;
	if (frets.some((fret) => fret !== null && fret < 0)) return null;
	const fretted = frets.filter((fret): fret is number => fret !== null && fret > 0);
	if (fretted.length > 0 && Math.max(...fretted) - Math.min(...fretted) >= HAND_SPAN) return null;
	return { frets, fingers: null, barres: inferBarres(frets) };
}

/**
 * A barre for a hand-written shape: the lowest fret, held from the first to the last string
 * that uses it, when every string between is fretted at or above it and at least one higher.
 * `1 3 3 2 1 1` has one; `x 0 2 2 2 0` (three fingers) does not.
 */
export function inferBarres(frets: readonly (number | null)[]): Barre[] {
	const fretted = frets.filter((fret): fret is number => fret !== null && fret > 0);
	if (fretted.length < 3) return [];
	const lowest = Math.min(...fretted);
	const from = frets.indexOf(lowest);
	const to = frets.lastIndexOf(lowest);
	if (to <= from) return [];
	const between = frets.slice(from, to + 1);
	if (between.some((fret) => fret === null || fret < lowest)) return [];
	if (!between.some((fret) => fret !== null && fret > lowest)) return [];
	return [{ fret: lowest, from, to }];
}

function sameFrets(a: readonly (number | null)[], b: readonly (number | null)[]): boolean {
	return a.length === b.length && a.every((fret, i) => fret === b[i]);
}

/** One fingering offered by the shape chooser. */
export interface ShapeChoice {
	voicing: Voicing;
	/** What picking it writes: the frets of a `%shape` line, or null to remove the line. */
	frets: (number | null)[] | null;
	/** `Your shape` for a `%shape` that is not in the library, `Default` for the library's first. */
	label: 'Your shape' | 'Default' | null;
	/** The fingering shown now: picking it changes nothing. */
	current: boolean;
}

/**
 * What the chooser offers for a chord: its own `%shape` first when it is not a library
 * fingering, then every library fingering. Picking the library's first removes the `%shape`
 * line. Empty when there is nothing to choose between.
 */
export function shapeChoices(diagram: ChordDiagram): ShapeChoice[] {
	const choices: ShapeChoice[] = [];
	if (diagram.shape && diagram.index === null && diagram.shown) {
		choices.push({ voicing: diagram.shown, frets: diagram.shape.frets, label: 'Your shape', current: true });
	}
	diagram.voicings.forEach((voicing, index) => {
		choices.push({
			voicing,
			frets: index === 0 ? null : voicing.frets,
			label: index === 0 ? 'Default' : null,
			current: diagram.index === index,
		});
	});
	return choices.length > 1 ? choices : [];
}
