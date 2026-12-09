/**
 * The `tuning` property: one note per string, in the instrument's string order (low to high on
 * guitar).
 * Pure TypeScript: no Obsidian imports, so it can be unit-tested.
 */

import { nameKey, type Instrument } from '../model/instrument';
import type { ParseError } from '../model/song';
import { noteChroma } from './note';

/** A note with an optional octave: `E`, `Eb`, `F#`, `e`, `E2`. */
const NOTE = /^([A-Ga-g])([#b♯♭]?)(\d?)$/;
const NOTES_RUN = /[A-Ga-g][#b♯♭]?\d?/g;

export type Tuning =
	| {
			valid: true;
			/** In string order, as read: `Eb`, `F#`. */
			notes: string[];
			/**
			 * Semitones each string is tuned from standard, the nearest way: drop D is
			 * `[-2, 0, 0, 0, 0, 0]`. Ties (6 semitones) count as down.
			 */
			offsets: number[];
			/** The offset when every string moves by the same amount (0 for standard), else null. */
			shift: number | null;
			/** MIDI note per string, when every note was written with its octave (`G3 C4 E4 A4`). */
			midi?: number[];
	  }
	/** Not one note per string: chord diagrams and tabs use standard tuning. */
	| { valid: false; text: string };

/** Reads the `tuning` property for an instrument. Empty means its standard tuning. */
export function parseTuning(text: string | null, instrument: Instrument): Tuning {
	const value = (text ?? '').trim();
	const named = instrument.tunings[nameKey(value)];
	const read = readNotes(named ?? (value === '' ? instrument.standard.join(' ') : value), instrument.strings);
	if (!read) return { valid: false, text: value };

	const { notes, octaves } = read;
	const offsets = notes.map((note, index) => offset(note, instrument.standard[index] ?? note));
	const first = offsets[0] ?? 0;
	const shift = offsets.every((value) => value === first) ? first : null;
	const tuning: Tuning = { valid: true, notes, offsets, shift };
	if (octaves.every((octave) => octave !== null)) {
		tuning.midi = notes.map((note, index) => midiOf(note, octaves[index] ?? 0));
	}
	return tuning;
}

/**
 * Notes separated by spaces, commas or dashes, or written together (`EADGBE`, `EbAbDbGbBbEb`).
 * Written together, a `b` after a note is a flat, unless that does not give one note per string:
 * `eadgbe`.
 */
function readNotes(value: string, strings: number): { notes: string[]; octaves: (number | null)[] } | null {
	const words = value.split(/[\s,-]+/).filter((word) => word !== '');
	let notes = words;
	if (words.length === 1) {
		notes = [...(value.match(NOTES_RUN) ?? [])];
		if (notes.join('') !== value) return null;
		if (notes.length !== strings && /^[A-Ga-g]+$/.test(value)) notes = [...value];
	}
	if (notes.length !== strings) return null;

	const result: string[] = [];
	const octaves: (number | null)[] = [];
	for (const word of notes) {
		const match = NOTE.exec(word);
		if (!match) return null;
		const accidental = (match[2] ?? '').replace('♯', '#').replace('♭', 'b');
		result.push((match[1] ?? '').toUpperCase() + accidental);
		octaves.push(match[3] ? Number(match[3]) : null);
	}
	return { notes: result, octaves };
}

/** A note in scientific pitch as MIDI: `E2` is 40, and `Cb4` is B3, 59. */
function midiOf(note: string, octave: number): number {
	const letter = noteChroma(note.charAt(0)) ?? 0;
	const accidental = note.endsWith('#') ? 1 : note.endsWith('b') && note.length > 1 ? -1 : 0;
	return letter + accidental + 12 * (octave + 1);
}

/** Semitones from the standard note to the tuned note, in -6 to 5. */
function offset(note: string, standard: string): number {
	const diff = (noteChroma(note) ?? 0) - (noteChroma(standard) ?? 0);
	const up = ((diff % 12) + 12) % 12;
	return up >= 6 ? up - 12 : up;
}

/** The error for a tuning that cannot be read, shown without a line number. */
export function checkTuning(tuning: Tuning, instrument: Instrument): ParseError[] {
	if (tuning.valid) return [];
	const { strings, tuningOrder, standard } = instrument;
	return [
		{
			line: null,
			message: `Tuning ${tuning.text} is not ${strings} notes from ${tuningOrder}, such as ${standard.join(' ')}; chord diagrams and tabs use standard tuning.`,
		},
	];
}
